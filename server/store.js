const crypto = require('node:crypto');
const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');

const mongoEnabled = Boolean(process.env.MONGODB_URI);
const memoryUsers = new Map();
const memoryTasks = new Map();

const idOf = (record) => String(record?._id ?? record?.id ?? '');

async function createUser({ name, email, passwordHash }) {
  if (mongoEnabled) {
    return User.create({ name, email, passwordHash });
  }
  if ([...memoryUsers.values()].some((user) => user.email === email)) {
    const error = new Error('Email is already registered.');
    error.code = 11000;
    throw error;
  }
  const now = new Date();
  const user = { id: crypto.randomUUID(), name, email, passwordHash, createdAt: now, updatedAt: now };
  memoryUsers.set(user.id, user);
  return user;
}

async function findUserByEmail(email, { withPassword = false } = {}) {
  if (mongoEnabled) {
    const query = User.findOne({ email });
    if (withPassword) query.select('+passwordHash');
    return query.exec();
  }
  return [...memoryUsers.values()].find((user) => user.email === email) || null;
}

async function findUserById(userId, { withPassword = false } = {}) {
  if (mongoEnabled) {
    const query = User.findById(userId);
    if (withPassword) query.select('+passwordHash');
    return query.exec();
  }
  return memoryUsers.get(String(userId)) || null;
}

async function updateUser(userId, updates) {
  if (mongoEnabled) {
    return User.findByIdAndUpdate(userId, { $set: updates }, { returnDocument: 'after', runValidators: true }).exec();
  }
  const user = memoryUsers.get(String(userId));
  if (!user) return null;
  if (updates.email && [...memoryUsers.values()].some((item) => item.id !== user.id && item.email === updates.email)) {
    const error = new Error('Email is already registered.');
    error.code = 11000;
    throw error;
  }
  Object.assign(user, updates, { updatedAt: new Date() });
  return user;
}

async function updatePassword(userId, passwordHash) {
  if (mongoEnabled) {
    return User.updateOne({ _id: userId }, { $set: { passwordHash } }).exec();
  }
  const user = memoryUsers.get(String(userId));
  if (!user) return null;
  user.passwordHash = passwordHash;
  user.updatedAt = new Date();
  return user;
}

async function createTask({ userId, title, description, priority, dueAt, completed = false }) {
  if (mongoEnabled) {
    const completedAt = completed ? new Date() : null;
    return Task.create({ userId, title, description, priority, dueAt, completed, completedAt });
  }
  const now = new Date();
  const task = {
    id: crypto.randomUUID(),
    userId: String(userId),
    title,
    description,
    priority,
    dueAt: new Date(dueAt),
    completed,
    completedAt: completed ? now : null,
    createdAt: now,
    updatedAt: now,
  };
  memoryTasks.set(task.id, task);
  return task;
}

async function listTasksForUser(userId) {
  if (mongoEnabled) {
    return Task.find({ userId }).sort({ dueAt: 1, createdAt: -1 }).exec();
  }
  return [...memoryTasks.values()]
    .filter((task) => task.userId === String(userId))
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt) || new Date(b.createdAt) - new Date(a.createdAt));
}

async function findTaskForUser(taskId, userId) {
  if (mongoEnabled) {
    if (!mongoose.isValidObjectId(taskId)) return null;
    return Task.findOne({ _id: taskId, userId }).exec();
  }
  const task = memoryTasks.get(String(taskId));
  return task && task.userId === String(userId) ? task : null;
}

async function updateTaskForUser(taskId, userId, updates) {
  const taskUpdates = { ...updates };
  if (Object.hasOwn(taskUpdates, 'completed')) {
    taskUpdates.completedAt = taskUpdates.completed ? new Date() : null;
  }
  if (mongoEnabled) {
    if (!mongoose.isValidObjectId(taskId)) return null;
    return Task.findOneAndUpdate(
      { _id: taskId, userId },
      { $set: taskUpdates },
      { returnDocument: 'after', runValidators: true, context: 'query' },
    ).exec();
  }
  const task = memoryTasks.get(String(taskId));
  if (!task || task.userId !== String(userId)) return null;
  Object.assign(task, taskUpdates, { updatedAt: new Date() });
  return task;
}

async function deleteTaskForUser(taskId, userId) {
  if (mongoEnabled) {
    if (!mongoose.isValidObjectId(taskId)) return false;
    const result = await Task.deleteOne({ _id: taskId, userId }).exec();
    return result.deletedCount === 1;
  }
  const task = memoryTasks.get(String(taskId));
  if (!task || task.userId !== String(userId)) return false;
  memoryTasks.delete(String(taskId));
  return true;
}

module.exports = {
  mongoEnabled,
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
  updatePassword,
  createTask,
  listTasksForUser,
  findTaskForUser,
  updateTaskForUser,
  deleteTaskForUser,
};
