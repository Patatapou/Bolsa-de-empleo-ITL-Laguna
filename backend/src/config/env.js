import 'dotenv/config';
import { z } from 'zod';

const booleanFromEnv = z.preprocess((value) => {
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return value;
}, z.boolean());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default('1d'),
  FRONTEND_ORIGIN: z.string().url(),
  TRUST_PROXY: booleanFromEnv.default(false),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
});

const source =
  process.env.NODE_ENV === 'test'
    ? {
        MONGO_URI: 'mongodb://127.0.0.1:27017/bolsa_empleo_itl_test',
        JWT_SECRET: 'test-secret-with-at-least-32-characters',
        FRONTEND_ORIGIN: 'http://localhost:5173',
        RATE_LIMIT_WINDOW_MS: '60000',
        RATE_LIMIT_MAX: '100000',
        AUTH_RATE_LIMIT_WINDOW_MS: '60000',
        AUTH_RATE_LIMIT_MAX: '1000',
      }
    : process.env;

const result = envSchema.safeParse(source);

if (!result.success) {
  const details = result.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Configuración de entorno inválida: ${details}`);
}

export const env = result.data;
