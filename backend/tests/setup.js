import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll } from 'vitest';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGO_URI = mongoServer.getUri('bolsa_empleo_itl_test');
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  process.env.FRONTEND_ORIGIN = 'http://localhost:5173';
  process.env.TRUST_PROXY = 'false';
});

afterAll(async () => {
  await mongoServer?.stop();
});
