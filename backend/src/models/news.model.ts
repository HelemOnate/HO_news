import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  BelongsTo,
  ForeignKey,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { HONewsAttributes, HONewsCreationAttributes } from '../types';
import { HO_Author } from './author.model';

@Table({
  tableName: 'HO_news',
  timestamps: true,
})
export class HO_News extends Model<HONewsAttributes, HONewsCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @AllowNull(true)
  @Column(DataType.TEXT)
  abstract?: string;

  @AllowNull(true)
  @Column(DataType.TEXT)
  content_news?: string;

  @AllowNull(false)
  @ForeignKey(() => HO_Author)
  @Column(DataType.INTEGER)
  author_id!: number;

  @CreatedAt
  @Column(DataType.DATE)
  createdAt!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updatedAt!: Date;

  // Relaciones
  @BelongsTo(() => HO_Author, { foreignKey: 'author_id', as: 'author' })
  author!: HO_Author;
}