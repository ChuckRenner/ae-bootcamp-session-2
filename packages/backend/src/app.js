const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const Database = require('better-sqlite3');

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Initialize in-memory SQLite database
const db = new Database(':memory:');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    due_date TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

// Insert some initial data
const initialTasks = [
  { name: 'Task 1', due_date: '2026-08-05' },
  { name: 'Task 2', due_date: '2026-08-01' },
  { name: 'Task 3', due_date: null },
];
const insertStmt = db.prepare('INSERT INTO tasks (name, due_date) VALUES (?, ?)');

initialTasks.forEach(task => {
  insertStmt.run(task.name, task.due_date);
});

console.log('In-memory database initialized with sample data');

// Validate a task name, returning an error message or null if valid
function validateName(name) {
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return 'Task name is required';
  }
  return null;
}

// Validate a due date, returning an error message or null if valid
function validateDueDate(dueDate) {
  if (dueDate === null || dueDate === undefined) {
    return null;
  }
  if (typeof dueDate !== 'string' || isNaN(Date.parse(dueDate))) {
    return 'Due date must be a valid date string';
  }
  return null;
}

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend server is running' });
});

// API Routes
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = db
      .prepare('SELECT * FROM tasks ORDER BY due_date IS NULL, due_date ASC, id ASC')
      .all();
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.post('/api/tasks', (req, res) => {
  try {
    const { name, due_date: dueDate = null } = req.body;

    const nameError = validateName(name);
    if (nameError) {
      return res.status(400).json({ error: nameError });
    }

    const dueDateError = validateDueDate(dueDate);
    if (dueDateError) {
      return res.status(400).json({ error: dueDateError });
    }

    const result = insertStmt.run(name, dueDate);
    const id = result.lastInsertRowid;

    const newTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid task ID is required' });
    }

    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const name = Object.prototype.hasOwnProperty.call(req.body, 'name')
      ? req.body.name
      : existingTask.name;
    const dueDate = Object.prototype.hasOwnProperty.call(req.body, 'due_date')
      ? req.body.due_date
      : existingTask.due_date;

    const nameError = validateName(name);
    if (nameError) {
      return res.status(400).json({ error: nameError });
    }

    const dueDateError = validateDueDate(dueDate);
    if (dueDateError) {
      return res.status(400).json({ error: dueDateError });
    }

    db.prepare('UPDATE tasks SET name = ?, due_date = ? WHERE id = ?').run(name, dueDate, id);

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid task ID is required' });
    }

    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    const result = deleteStmt.run(id);

    if (result.changes > 0) {
      res.json({ message: 'Task deleted successfully', id: parseInt(id) });
    } else {
      res.status(404).json({ error: 'Task not found' });
    }
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = { app, db, insertStmt, validateName, validateDueDate };