import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from './env';

const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.user,
  password: config.database.password,
  database: config.database.name,
  synchronize: false, // Never auto-sync in production
  logging: config.nodeEnv === 'development',
  entities: [__dirname + '/../models/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
  subscribers: [__dirname + '/../subscribers/**/*{.ts,.js}'],
  extra: {
    max: 10, // Maximum number of connections in the pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
};

if (config.nodeEnv === 'production') {
  dataSourceOptions.ssl = {
    rejectUnauthorized: false,
  };
}

export const AppDataSource = new DataSource(dataSourceOptions);

let isInitialized = false;

export const initializeDatabase = async (): Promise<void> => {
  if (isInitialized) {
    return;
  }

  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('Database connection established via TypeORM');
      isInitialized = true;
    }
  } catch (error) {
    console.error('Error during database initialization:', error);
    throw error;
  }
};

export const closeDatabase = async (): Promise<void> => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed');
      isInitialized = false;
    }
  } catch (error) {
    console.error('Error during database closure:', error);
    throw error;
  }
};

export const getRepository = <T>(entity: new () => T) => {
  if (!AppDataSource.isInitialized) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return AppDataSource.getRepository(entity);
};

export default AppDataSource;
