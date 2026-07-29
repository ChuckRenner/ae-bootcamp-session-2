import React, { useState, useEffect } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import './App.css';

// Format a Date object as a YYYY-MM-DD string for the API
function formatDueDate(date) {
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTaskName, setNewTaskName] = useState('');
  const [newDueDate, setNewDueDate] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDueDate, setEditDueDate] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tasks');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const result = await response.json();
      setTasks(result);
      setError(null);
    } catch (err) {
      setError('Failed to fetch tasks: ' + err.message);
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newTaskName,
          due_date: formatDueDate(newDueDate),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add task');
      }

      setNewTaskName('');
      setNewDueDate(null);
      setError(null);
      await fetchTasks();
    } catch (err) {
      setError('Error adding task: ' + err.message);
      console.error('Error adding task:', err);
    }
  };

  const handleDelete = async (taskId) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }

      setTasks(tasks.filter(task => task.id !== taskId));
      setError(null);
    } catch (err) {
      setError('Error deleting task: ' + err.message);
      console.error('Error deleting task:', err);
    }
  };

  const openEditDialog = (task) => {
    setEditingTask(task);
    setEditName(task.name);
    setEditDueDate(task.due_date ? new Date(task.due_date) : null);
  };

  const closeEditDialog = () => {
    setEditingTask(null);
  };

  const handleEditSave = async () => {
    if (!editName.trim() || !editingTask) return;

    try {
      const response = await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editName,
          due_date: formatDueDate(editDueDate),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update task');
      }

      closeEditDialog();
      setError(null);
      await fetchTasks();
    } catch (err) {
      setError('Error updating task: ' + err.message);
      console.error('Error updating task:', err);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Box component="header" sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" component="h1" gutterBottom>
            To Do App
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Keep track of your tasks
          </Typography>
        </Box>

        <Box component="section" sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Add New Task
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}
          >
            <TextField
              label="Task name"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              sx={{ flex: 1, minWidth: 200 }}
            />
            <DatePicker
              label="Due date (optional)"
              value={newDueDate}
              onChange={setNewDueDate}
              slotProps={{
                textField: { sx: { minWidth: 180 } },
                field: { clearable: true, onClear: () => setNewDueDate(null) },
              }}
            />
            <Button type="submit" variant="contained">
              Add Task
            </Button>
          </Box>
        </Box>

        <Box component="section">
          <Typography variant="h6" component="h2" gutterBottom>
            Tasks
          </Typography>
          {loading && <CircularProgress aria-label="Loading tasks" />}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {!loading && !error && (
            tasks.length > 0 ? (
              <List>
                {tasks.map((task) => (
                  <ListItem
                    key={task.id}
                    divider
                    secondaryAction={
                      <Stack direction="row" spacing={1}>
                        <IconButton
                          aria-label={`Edit ${task.name}`}
                          onClick={() => openEditDialog(task)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          aria-label={`Delete ${task.name}`}
                          onClick={() => handleDelete(task.id)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Stack>
                    }
                  >
                    <ListItemText
                      primary={task.name}
                      secondary={task.due_date ? `Due ${task.due_date}` : 'No due date'}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography>No tasks found. Add some!</Typography>
            )
          )}
        </Box>

        <Dialog open={Boolean(editingTask)} onClose={closeEditDialog} fullWidth maxWidth="xs">
          <DialogTitle>Edit Task</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Task name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                autoFocus
                fullWidth
              />
              <DatePicker
                label="Due date (optional)"
                value={editDueDate}
                onChange={setEditDueDate}
                slotProps={{
                  textField: { fullWidth: true },
                  field: { clearable: true, onClear: () => setEditDueDate(null) },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeEditDialog}>Cancel</Button>
            <Button onClick={handleEditSave} variant="contained">
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </LocalizationProvider>
  );
}

export default App;