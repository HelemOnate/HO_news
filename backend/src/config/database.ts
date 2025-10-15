import { Sequelize } from 'sequelize-typescript';
import { Dialect } from 'sequelize';
import dotenv from 'dotenv';
import { HO_Author, HO_News } from '../models';

dotenv.config();

// Configuración para diferentes bases de datos
const getDatabaseConfig = () => {
  const dbType = (process.env.DB_TYPE as string) || 'sqlite';
  
  const configs = {
    sqlite: {
      dialect: 'sqlite' as Dialect,
      storage: process.env.SQLITE_DB_PATH || './database/news_ho.db',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    },
    mysql: {
      dialect: 'mysql' as Dialect,
      host: process.env.MYSQL_HOST || 'localhost',
      port: parseInt(process.env.MYSQL_PORT || '3306'),
      database: process.env.MYSQL_DATABASE || 'news_ho_db',
      username: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    },
    postgresql: {
      dialect: 'postgres' as Dialect,
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432'),
      database: process.env.POSTGRES_DATABASE || 'news_ho_db',
      username: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || '',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    },
    sqlserver: {
      dialect: 'mssql' as Dialect,
      host: process.env.SQLSERVER_HOST || 'localhost',
      port: parseInt(process.env.SQLSERVER_PORT || '1433'),
      database: process.env.SQLSERVER_DATABASE || 'news_ho_db',
      username: process.env.SQLSERVER_USER || 'sa',
      password: process.env.SQLSERVER_PASSWORD || '',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        options: {
          encrypt: false,
          trustServerCertificate: true,
        },
      },
    },
  };

  return configs[dbType as keyof typeof configs] || configs.sqlite;
};

// Crear instancia de Sequelize
const sequelize = new Sequelize({
  ...getDatabaseConfig(),
  models: [HO_Author, HO_News],
});

export { sequelize };
export default sequelize;