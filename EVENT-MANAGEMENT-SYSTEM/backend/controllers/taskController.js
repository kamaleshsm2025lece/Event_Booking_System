import Task from "../models/Task.js";

export async function getTasks(req, res) {
  try {
    res.json(await Task.find().sort({ dueDate: 1, createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createTask(req, res) {
  try {
    const task = await Task.create({
      title: req.body.title,
      description: req.body.description || "",
      dueDate: req.body.dueDate || "",
      priority: req.body.priority || "Medium"
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function updateTask(req, res) {
  try {
    const allowed = {};
    for (const key of ["title", "description", "dueDate", "priority", "status"]) {
      if (req.body[key] !== undefined) allowed[key] = req.body[key];
    }
    const task = await Task.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteTask(req, res) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted." });
  } catch {
    res.status(400).json({ message: "Invalid task ID." });
  }
}
