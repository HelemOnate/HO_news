import { Optional } from 'sequelize';

// Atributos del modelo HO_Author
export interface HOAuthorAttributes {
  id: number;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Atributos opcionales para creación de HO_Author
export interface HOAuthorCreationAttributes extends Optional<HOAuthorAttributes, 'id'> {}

// Atributos del modelo HO_News
export interface HONewsAttributes {
  id: number;
  abstract?: string;
  content_news?: string;
  author_id: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Atributos opcionales para creación de HO_News
export interface HONewsCreationAttributes extends Optional<HONewsAttributes, 'id'> {}

// Tipos para relaciones
export interface HONewsWithAuthor extends HONewsAttributes {
  author?: HOAuthorAttributes;
}

// Tipos para requests
export interface CreateAuthorRequest {
  name: string;
}

export interface UpdateAuthorRequest {
  name?: string;
}

export interface CreateNewsRequest {
  abstract?: string;
  content_news?: string;
  author_id: number;
}

export interface UpdateNewsRequest {
  abstract?: string;
  content_news?: string;
  author_id?: number;
}

// Tipos para responses
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Tipos para paginación
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Tipos para configuración de base de datos
export type DatabaseType = 'sqlite' | 'mysql' | 'postgresql' | 'sqlserver';

export interface DatabaseConfig {
  type: DatabaseType;
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  password?: string;
  storage?: string; // Para SQLite
}