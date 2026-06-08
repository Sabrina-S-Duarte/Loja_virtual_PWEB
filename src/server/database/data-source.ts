import { DataSource, DataSourceOptions } from 'typeorm';
import { config as loadEnv } from 'dotenv';
import { UserEntity } from './entities/user.entity';
import { ProductEntity } from './entities/product.entity';
import { OrderEntity } from './entities/order.entity';
import { CategoryEntity } from './entities/category.entity';
import { FavoriteEntity } from './entities/favorite.entity';

// Carrega variáveis do arquivo .env
loadEnv();

function createDataSourceOptions(): DataSourceOptions {
  const dbType = process.env['DB_TYPE'] || 'better-sqlite3';
  const entities = [UserEntity, ProductEntity, OrderEntity, CategoryEntity, FavoriteEntity];

  if (dbType === 'mysql' || dbType === 'mariadb') {
    return {
      type: dbType as 'mysql' | 'mariadb',
      host: process.env['DB_HOST'] || 'localhost',
      port: parseInt(process.env['DB_PORT'] || '3306', 10),
      username: process.env['DB_USER'] || 'root',
      password: process.env['DB_PASS'] || '',
      database: process.env['DB_NAME'] || 'gato_no_cartucho',
      synchronize: true,
      entities,
    };
  }

  if (dbType === 'postgres') {
    return {
      type: 'postgres',
      host: process.env['DB_HOST'] || 'localhost',
      port: parseInt(process.env['DB_PORT'] || '5432', 10),
      username: process.env['DB_USER'] || 'postgres',
      password: process.env['DB_PASS'] || '',
      database: process.env['DB_NAME'] || 'gato_no_cartucho',
      synchronize: true,
      entities,
    };
  }

  // Padrão: SQLite (não precisa instalar nada, o banco é um arquivo)
  return {
    type: 'better-sqlite3' as any,
    database: process.env['DB_NAME'] || './database.sqlite',
    synchronize: true,
    entities,
  };
}

export const AppDataSource = new DataSource(createDataSourceOptions());
