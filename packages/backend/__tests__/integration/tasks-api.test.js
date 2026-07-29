const request = require('supertest');
const { app, db } = require('../../src/app');

// Close the database connection after all tests
afterAll(() => {
  if (db) {
    db.close();
  }
});

// Test helpers
const createTask = async (name = 'Temp Task', dueDate = null) => {
  const response = await request(app)
    .post('/api/tasks')
    .send({ name, due_date: dueDate })
    .set('Accept', 'application/json');

  expect(response.status).toBe(201);
  expect(response.body).toHaveProperty('id');
  return response.body;
};

describe('Tasks API', () => {
  describe('GET /api/tasks', () => {
    it('should return all tasks ordered by due date, earliest first, with no-due-date tasks last', async () => {
      await createTask('Later Task', '2027-01-10');
      await createTask('Earlier Task', '2027-01-01');
      await createTask('No Due Date Task', null);

      const response = await request(app).get('/api/tasks');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);

      const dueDates = response.body.map(task => task.due_date);
      const withDueDates = dueDates.filter(dueDate => dueDate !== null);
      const sorted = [...withDueDates].sort();
      expect(withDueDates).toEqual(sorted);

      const lastDueDateIndex = dueDates.map(dueDate => dueDate !== null).lastIndexOf(true);
      const firstNullIndex = dueDates.indexOf(null);
      if (firstNullIndex !== -1) {
        expect(firstNullIndex).toBeGreaterThan(lastDueDateIndex);
      }
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task with a due date', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ name: 'Test Task', due_date: '2027-02-01' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Test Task');
      expect(response.body.due_date).toBe('2027-02-01');
    });

    it('should create a new task without a due date', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ name: 'Test Task No Due Date' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body.due_date).toBeNull();
    });

    it('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({})
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Task name is required');
    });

    it('should return 400 if due date is invalid', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ name: 'Test Task', due_date: 'not-a-date' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Due date must be a valid date string');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update a task name', async () => {
      const task = await createTask('Original Name');

      const response = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ name: 'Updated Name' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated Name');
    });

    it('should update a task due date', async () => {
      const task = await createTask('Task With Due Date', '2027-03-01');

      const response = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ due_date: '2027-04-01' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.due_date).toBe('2027-04-01');
    });

    it('should clear a task due date when explicitly set to null', async () => {
      const task = await createTask('Task To Clear Due Date', '2027-05-01');

      const response = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ due_date: null })
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.due_date).toBeNull();
    });

    it('should return 400 if updated name is empty', async () => {
      const task = await createTask('Task To Invalidate');

      const response = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ name: '' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Task name is required');
    });

    it('should return 404 when task does not exist', async () => {
      const response = await request(app)
        .put('/api/tasks/999999')
        .send({ name: 'Does Not Matter' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Task not found');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete an existing task', async () => {
      const task = await createTask('Task To Be Deleted');

      const deleteResponse = await request(app).delete(`/api/tasks/${task.id}`);
      expect(deleteResponse.status).toBe(200);
      expect(deleteResponse.body).toEqual({ message: 'Task deleted successfully', id: task.id });

      const deleteAgain = await request(app).delete(`/api/tasks/${task.id}`);
      expect(deleteAgain.status).toBe(404);
      expect(deleteAgain.body).toHaveProperty('error', 'Task not found');
    });

    it('should return 404 when task does not exist', async () => {
      const response = await request(app).delete('/api/tasks/999999');
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Task not found');
    });

    it('should return 400 for invalid id', async () => {
      const response = await request(app).delete('/api/tasks/abc');
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Valid task ID is required');
    });
  });
});
