import { sequelize } from '../config/database';

async function checkDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log('Database connection successful.');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

void checkDatabase();
