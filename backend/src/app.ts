import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { errorHandler } from './middlewares/errorHandler';
import healthRouter from './routes/health.routes';
import authRouter from './routes/auth.routes';
import documentRouter from './routes/document.routes';
import chatRouter from './routes/chat.routes';
import { env } from './config/env';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(cors({
  origin: env.frontendUrl,
  credentials: true,
}));
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/documents', documentRouter);
app.use('/api/chat', chatRouter);
app.use(errorHandler);

export default app;
