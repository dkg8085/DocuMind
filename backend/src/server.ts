import { env } from './config/env';
import { sequelize } from './config/database';
import app from './app';
import { initializeDatabase } from './models';

async function startServer(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log('MySQL connection established.');
    await initializeDatabase();

    const server = app.listen(env.port, () => {
      console.log(`DocuMind AI API listening at http://localhost:${env.port}`);
    });

    const shutdown = (signal: string): void => {
      console.log(`${signal} received; closing server.`);
      server.close(() => {
        void sequelize.close().finally(() => process.exit(0));
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Unable to start the API:', error);
    await sequelize.close();
    process.exitCode = 1;
  }
}

void startServer();
