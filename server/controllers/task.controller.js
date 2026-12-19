const store = require('../store');
const mongoose = require('mongoose');

const PRIORITIES = new Set(['low', 'medium', 'high']);
const taskIdOf = (task) => String(task._id ?? task.id);

function serializeTask(task) {
  return {
    id: taskIdOf(task),
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    dueAt: task.dueAt ? new Date(task.dueAt).toISOString() : null,
    completed: Boolean(task.completed),
    completedAt: task.completedAt ? new Date(task.completedAt).toISOString() : null,
    createdAt: task.createdAt ? new Date(task.createdAt).toISOString() : null,
    updatedAt: task.updatedAt ? new Date(task.updatedAt).toISOString() : null,
  };
}

function validateDueAt(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function validateTaskBody(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'A task payload is required.' };
  }
  const updates = {};

  if (!partial || Object.hasOwn(body, 'title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length > 120) return { error: 'Task titles must be between 1 and 120 characters.' };
    updates.title = title;
  }
  if (!partial || Object.hasOwn(body, 'description')) {
    const description = body.description == null ? '' : body.description;
    if (typeof description !== 'string' || description.trim().length > 1600) {
      return { error: 'Descriptions must be 1,600 characters or fewer.' };
    }
    updates.description = description.trim();
  }
  if (!partial || Object.hasOwn(body, 'priority')) {
    const priority = body.priority ?? 'medium';
    if (typeof priority !== 'string' || !PRIORITIES.has(priority)) {
      return { error: 'Choose a valid task priority.' };
    }
    updates.priority = priority;
  }
  if (!partial || Object.hasOwn(body, 'dueAt')) {
    const dueAt = validateDueAt(body.dueAt);
    if (!dueAt) return { error: 'Choose a valid due date and time.' };
    updates.dueAt = dueAt;
  }
  if (Object.hasOwn(body, 'completed')) {
    if (typeof body.completed !== 'boolean') return { error: 'Completion status must be true or false.' };
    updates.completed = body.completed;
  } else if (!partial) {
    updates.completed = false;
  }

  if (partial && Object.keys(updates).length === 0) {
    return { error: 'Add at least one field to update.' };
  }
  return { updates };
}

async function listTasks(req, res, next) {
  try {
    const tasks = await store.listTasksForUser(String(req.user._id ?? req.user.id));
    return res.json({ tasks: tasks.map(serializeTask) });
  } catch (error) {
    next(error);
  }
}

async function getTask(req, res, next) {
  try {
    const task = await store.findTaskForUser(req.params.id, String(req.user._id ?? req.user.id));
    if (!task) return res.status(404).json({ error: { message: 'Task not found.' } });
    return res.json({ task: serializeTask(task) });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  const validation = validateTaskBody(req.body);
  if (validation.error) return res.status(400).json({ error: { message: validation.error } });

  try {
    const task = await store.createTask({
      ...validation.updates,
      userId: String(req.user._id ?? req.user.id),
    });
    return res.status(201).json({ task: serializeTask(task) });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  const validation = validateTaskBody(req.body, { partial: true });
  if (validation.error) return res.status(400).json({ error: { message: validation.error } });

  try {
    const task = await store.updateTaskForUser(
      req.params.id,
      String(req.user._id ?? req.user.id),
      validation.updates,
    );
    if (!task) return res.status(404).json({ error: { message: 'Task not found.' } });
    return res.json({ task: serializeTask(task) });
  } catch (error) {
    if (error instanceof mongoose.Error.CastError || error.name === 'CastError') {
      return res.status(404).json({ error: { message: 'Task not found.' } });
    }
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const deleted = await store.deleteTaskForUser(req.params.id, String(req.user._id ?? req.user.id));
    if (!deleted) return res.status(404).json({ error: { message: 'Task not found.' } });
    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask, validateTaskBody };
