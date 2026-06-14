import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(Path(__file__).resolve().parent / ".env")


def resolve_frontend_dir() -> Path:
    candidates = [
        BASE_DIR / "frontend" / "dist",
        BASE_DIR / "frontend",
    ]

    for candidate in candidates:
        if (candidate / "index.html").exists():
            return candidate

    raise RuntimeError("Frontend directory could not be resolved")


FRONTEND_DIR = resolve_frontend_dir()


def get_service_urls(env_name: str, defaults: list[str]) -> list[str]:
    configured = os.getenv(env_name, "").strip()
    if configured:
        return [item.strip().rstrip("/") for item in configured.split(",") if item.strip()]

    return defaults


def get_backend_urls() -> list[str]:
    return get_service_urls("BACKEND_URLS", [
        "http://backend:8001/api",
        "http://127.0.0.1:8001/api",
    ])


def get_task_service_urls() -> list[str]:
    return get_service_urls("TASK_SERVICE_URLS", [
        "http://task-service:5000/api",
        "http://127.0.0.1:5000/api",
    ])

app = FastAPI(title="CampusFlow Gateway")

if (FRONTEND_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")
else:
    app.mount("/src", StaticFiles(directory=FRONTEND_DIR / "src"), name="src")
    app.mount("/css", StaticFiles(directory=FRONTEND_DIR / "css"), name="css")


def select_service_urls(path: str) -> list[str]:
    if path == "tasks" or path.startswith("tasks/"):
        return get_task_service_urls()

    return get_backend_urls()


async def proxy_request(request: Request, path: str, service_urls: list[str]):
    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in {
            "host",
            "content-length",
            "origin",
            "referer",
            "access-control-request-method",
            "access-control-request-headers",
        }
    }
    body = await request.body()
    last_error = None
    response = None

    async with httpx.AsyncClient(timeout=20.0) as client:
        for backend_url in service_urls:
            target_url = f"{backend_url}/{path}"
            try:
                response = await client.request(
                    request.method,
                    target_url,
                    headers=headers,
                    content=body,
                    params=request.query_params,
                )
                break
            except httpx.ConnectError as exc:
                last_error = exc
                continue

    if response is None:
        raise HTTPException(status_code=503, detail="Spring Boot backend is not reachable") from last_error

    content_type = response.headers.get("content-type", "")
    if "application/json" in content_type:
        return JSONResponse(status_code=response.status_code, content=response.json())
    return JSONResponse(status_code=response.status_code, content={"message": response.text})


@app.get("/")
async def login_page():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/dashboard")
async def dashboard_page():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def api_proxy(path: str, request: Request):
    try:
        return await proxy_request(request, path, select_service_urls(path))
    except HTTPException:
        raise
    except httpx.ConnectError as exc:
        raise HTTPException(status_code=503, detail="Requested backend service is not reachable") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Gateway failed to reach backend service") from exc
