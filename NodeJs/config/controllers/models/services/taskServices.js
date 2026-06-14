const Task = require("../tasks");

async function listTasks() {
  return Task.find().sort({ createdAt: -1 });
}

async function createTask(payload) {
  return Task.create({
    title: payload.title,
    description: payload.description,
    completed: Boolean(payload.completed),
  });
}

async function updateTask(id, payload) {
  return Task.findByIdAndUpdate(
    id,
    {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(payload.completed !== undefined ? { completed: Boolean(payload.completed) } : {}),
    },
    { new: true, runValidators: true }
  );
}

async function deleteTask(id) {
  return Task.findByIdAndDelete(id);
}

module.exports = {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
};
