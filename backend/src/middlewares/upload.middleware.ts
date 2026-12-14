import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env';

fs.mkdirSync(path.resolve(env.uploadDir), { recursive: true });

const allowed = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/x-markdown',
]);

export const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, done) => done(null, path.resolve(env.uploadDir)),
    filename: (_req, file, done) => {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      done(null, `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    done(null, allowed.has(file.mimetype) || /\.(pdf|docx|txt|md|markdown)$/i.test(file.originalname));
  },
});
