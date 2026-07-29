import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import App from '../App';

const initialTasks = [
  { id: 1, name: 'Earlier Task', due_date: '2027-01-01', created_at: '2023-01-01T00:00:00.000Z' },
  { id: 2, name: 'Later Task', due_date: '2027-02-01', created_at: '2023-01-02T00:00:00.000Z' },
  { id: 3, name: 'No Due Date Task', due_date: null, created_at: '2023-01-03T00:00:00.000Z' },
];

// In-memory task list backing the mock API, reset before each test
let mockTasks;

// Mock server to intercept API requests
const server = setupServer(
  // GET /api/tasks handler
  rest.get('/api/tasks', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(mockTasks));
  }),

  // POST /api/tasks handler
  rest.post('/api/tasks', (req, res, ctx) => {
    const { name, due_date: dueDate = null } = req.body;

    if (!name || name.trim() === '') {
      return res(
        ctx.status(400),
        ctx.json({ error: 'Task name is required' })
      );
    }

    const newTask = {
      id: mockTasks.length ? Math.max(...mockTasks.map((task) => task.id)) + 1 : 1,
      name,
      due_date: dueDate,
      created_at: new Date().toISOString(),
    };
    mockTasks = [...mockTasks, newTask];

    return res(ctx.status(201), ctx.json(newTask));
  }),

  // PUT /api/tasks/:id handler
  rest.put('/api/tasks/:id', (req, res, ctx) => {
    const id = Number(req.params.id);
    const existingTask = mockTasks.find((task) => task.id === id);

    if (!existingTask) {
      return res(ctx.status(404), ctx.json({ error: 'Task not found' }));
    }

    const updatedTask = {
      ...existingTask,
      name: req.body.name ?? existingTask.name,
      due_date: req.body.due_date ?? existingTask.due_date,
    };
    mockTasks = mockTasks.map((task) => (task.id === id ? updatedTask : task));

    return res(ctx.status(200), ctx.json(updatedTask));
  }),

  // DELETE /api/tasks/:id handler
  rest.delete('/api/tasks/:id', (req, res, ctx) => {
    const id = Number(req.params.id);
    mockTasks = mockTasks.filter((task) => task.id !== id);
    return res(ctx.status(200), ctx.json({ message: 'Task deleted successfully', id }));
  })
);

// Setup and teardown for the mock server
beforeAll(() => server.listen());
beforeEach(() => {
  mockTasks = initialTasks.map((task) => ({ ...task }));
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('App Component', () => {
  test('renders the header', async () => {
    render(<App />);
    expect(screen.getByText('To Do App')).toBeInTheDocument();
    expect(screen.getByText('Keep track of your tasks')).toBeInTheDocument();
  });

  test('loads and displays tasks ordered by due date', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Earlier Task')).toBeInTheDocument();
    });

    const listText = screen.getByRole('list').textContent;
    expect(listText.indexOf('Earlier Task')).toBeLessThan(listText.indexOf('Later Task'));
    expect(listText.indexOf('Later Task')).toBeLessThan(listText.indexOf('No Due Date Task'));
    expect(screen.getByText('Due 2027-01-01')).toBeInTheDocument();
    expect(screen.getByText('No due date')).toBeInTheDocument();
  });

  test('adds a new task', async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Earlier Task')).toBeInTheDocument();
    });

    const input = screen.getByLabelText('Task name');
    await user.type(input, 'New Test Task');

    const submitButton = screen.getByRole('button', { name: 'Add Task' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('New Test Task')).toBeInTheDocument();
    });
  });

  test('deletes a task', async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Earlier Task')).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: 'Delete Earlier Task' });
    await user.click(deleteButton);

    await waitFor(() => {
      expect(screen.queryByText('Earlier Task')).not.toBeInTheDocument();
    });
  });

  test('edits a task name', async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Earlier Task')).toBeInTheDocument();
    });

    const editButton = screen.getByRole('button', { name: 'Edit Earlier Task' });
    await user.click(editButton);

    const dialog = await screen.findByRole('dialog');
    const nameInput = within(dialog).getByLabelText('Task name');

    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Task Name');

    const saveButton = within(dialog).getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText('Updated Task Name')).toBeInTheDocument();
    });
  });

  test('handles API error', async () => {
    // Override the default handler to simulate an error
    server.use(
      rest.get('/api/tasks', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Failed to fetch tasks/)).toBeInTheDocument();
    });
  });

  test('shows empty state when no tasks', async () => {
    // Override the default handler to return empty array
    server.use(
      rest.get('/api/tasks', (req, res, ctx) => {
        return res(ctx.status(200), ctx.json([]));
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No tasks found. Add some!')).toBeInTheDocument();
    });
  });
});
