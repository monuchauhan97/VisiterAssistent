import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from './config/env';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.user,
  password: config.database.password,
  database: config.database.name,
  synchronize: false,
  logging: false,
  entities: ['src/models/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/**/*{.ts,.js}'],
  subscribers: ['src/subscribers/**/*{.ts,.js}'],
  ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
});
