process.env.JWT_SECRET = 'test_jwt_secret_for_jest_suite';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const { createMockDb } = require('./mockDb');

const mockDb = createMockDb();

jest.mock('../models/User', () => mockDb.UserModel);
jest.mock('../models/Todo', () => mockDb.TodoModel);

const app = require('../server');

describe('DevOps Todo API', () => {
  beforeEach(() => {
    mockDb.reset();
  });

  const registerUser = async (overrides = {}) => {
    const payload = {
      name: 'Alice Dev',
      email: 'alice@example.com',
      password: 'password123',
      ...overrides,
    };
    return request(app).post('/api/auth/register').send(payload);
  };

  describe('Authentication', () => {
    it('registers a new user and returns a JWT token', async () => {
      const res = await registerUser();

      expect(res.statusCode).toBe(201);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.email).toBe('alice@example.com');
      expect(res.body.user.password).toBeUndefined();
    });

    it('logs in an existing user with valid credentials', async () => {
      await registerUser();

      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.name).toBe('Alice Dev');
    });

    it('rejects invalid login credentials with 401', async () => {
      await registerUser();

      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'wrongpassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/invalid email or password/i);
    });
  });

  describe('Todo CRUD & Authorization', () => {
    it('rejects unauthorized requests without a token', async () => {
      const res = await request(app).get('/api/todos');

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/not authorized/i);
    });

    it('creates, fetches, updates, and deletes a todo for the authenticated user', async () => {
      const reg = await registerUser();
      const token = reg.body.token;

      // Create
      const createRes = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Write Dockerfile',
          description: 'Multi-stage build for client',
          priority: 'High',
          status: 'Todo',
        });

      expect(createRes.statusCode).toBe(201);
      expect(createRes.body.todo.title).toBe('Write Dockerfile');
      const todoId = createRes.body.todo._id;

      // Fetch list
      const listRes = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${token}`);

      expect(listRes.statusCode).toBe(200);
      expect(listRes.body.todos).toHaveLength(1);

      // Fetch stats
      const statsRes = await request(app)
        .get('/api/todos/stats')
        .set('Authorization', `Bearer ${token}`);

      expect(statsRes.statusCode).toBe(200);
      expect(statsRes.body.stats).toEqual({
        total: 1,
        pending: 1,
        inProgress: 0,
        completed: 0,
        highPriority: 1,
      });

      // Update
      const updateRes = await request(app)
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'Completed', priority: 'Low' });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.todo.status).toBe('Completed');
      expect(updateRes.body.todo.priority).toBe('Low');

      // Delete
      const deleteRes = await request(app)
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(deleteRes.statusCode).toBe(200);

      const afterDeleteRes = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${token}`);

      expect(afterDeleteRes.body.todos).toHaveLength(0);
    });

    it("prevents users from accessing or modifying another user's tasks", async () => {
      const userA = await registerUser({ email: 'usera@example.com' });
      const userB = await registerUser({ name: 'Bob', email: 'userb@example.com' });

      const created = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${userA.body.token}`)
        .send({ title: 'User A Private Task' });

      const todoId = created.body.todo._id;

      const getRes = await request(app)
        .get(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${userB.body.token}`);
      expect(getRes.statusCode).toBe(403);

      const putRes = await request(app)
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${userB.body.token}`)
        .send({ status: 'Completed' });
      expect(putRes.statusCode).toBe(403);

      const delRes = await request(app)
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${userB.body.token}`);
      expect(delRes.statusCode).toBe(403);
    });
  });
});
