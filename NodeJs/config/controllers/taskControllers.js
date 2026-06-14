const express = require("express");
const {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
} = require("./models/services/taskServices");

const router = express.Router();

router.get("/", async (request, response, next) => {
  try {
    response.json(await listTasks());
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    if (!request.body.title || !request.body.title.trim()) {
      response.status(400).json({ message: "Task title is required" });
      return;
    }

    const task = await createTask(request.body);
    response.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (request, response, next) => {
  try {
    const task = await updateTask(request.params.id, request.body);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    response.json(task);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const task = await deleteTask(request.params.id);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    response.json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
});

router.use((error, request, response, next) => {
  if (error.name === "CastError") {
    response.status(400).json({ message: "Invalid task id" });
    return;
  }

  if (error.name === "ValidationError") {
    response.status(400).json({ message: error.message });
    return;
  }

  response.status(500).json({ message: "Unexpected task service error" });
});

module.exports = router;
