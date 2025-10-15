import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  HasMany,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { HOAuthorAttributes, HOAuthorCreationAttributes } from '../types';
import { HO_News } from './news.model';

@Table({
  tableName: 'HO_authors',
  timestamps: true,
})
export class HO_Author extends Model<HOAuthorAttributes, HOAuthorCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING(100),
    validate: {
      notEmpty: true,
      len: [1, 100],
    },
  })
  name!: string;

  @CreatedAt
  @Column(DataType.DATE)
  createdAt!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updatedAt!: Date;

  // Relaciones
  @HasMany(() => HO_News, { foreignKey: 'author_id', as: 'news' })
  news!: HO_News[];
}