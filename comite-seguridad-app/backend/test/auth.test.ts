import request from 'supertest';
import app from '../src/app';
import { executeQuery } from '../src/utils/database';

describe('Auth API', () => {
  beforeAll(async () => {
    // Setup test database
    await executeQuery(`
      INSERT INTO users (id, nombre_completo, cargo, email, password_hash, role, must_change_password) 
      VALUES ('test-user-123', 'Test User', 'Test Cargo', 'test@example.com', 
              '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPjf4cGYXgBhG', 'MIEMBRO', 0)
    `);
  });

  afterAll(async () => {
    // Cleanup test data
    await executeQuery('DELETE FROM users WHERE email = @0', ['test@example.com']);
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Admin123!'
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toHaveProperty('email', 'test@example.com');
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });
  });
});