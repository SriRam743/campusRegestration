const express = require("express");
require("dotenv").config();

const connectDatabase = require("./config/db");
const taskController = require("./config/controllers/taskControllers");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(express.json());
app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }

  next();
});

app.get("/health", (request, response) => {
  response.json({ status: "UP", service: "task-service" });
});

app.use("/api/tasks", taskController);

app.use((request, response) => {
  response.status(404).json({ message: "Route not found" });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(500).json({ message: "Unexpected task service error" });
});

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Task service listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
