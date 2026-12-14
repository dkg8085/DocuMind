import dotenv from 'dotenv';

dotenv.config();

function readInteger(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: readInteger('PORT', 5000),
  dbHost: process.env.DB_HOST ?? '127.0.0.1',
  dbPort: readInteger('DB_PORT', 3306),
  dbName: process.env.DB_NAME ?? 'documind_ai',
  dbUser: process.env.DB_USER ?? 'root',
  dbPassword: process.env.DB_PASSWORD ?? '',
  jwtSecret: process.env.JWT_SECRET ?? 'change-this-secret-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  ollamaUrl: process.env.OLLAMA_URL ?? '',
  ollamaModel: process.env.OLLAMA_MODEL ?? 'llama3.2',
};
