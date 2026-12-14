import { sequelize } from '../config/database';
import { initializeDatabase } from '../models';

async function setupDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    await initializeDatabase();
    console.log('Database schema is ready.');
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

void setupDatabase();
