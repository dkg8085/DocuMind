import { DataTypes, Model, Sequelize } from 'sequelize';

export class Chunk extends Model {
  declare id: string;
  declare documentId: string;
  declare chunkIndex: number;
  declare pageNumber: number | null;
  declare content: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initChunk(sequelize: Sequelize): typeof Chunk {
  Chunk.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    documentId: { type: DataTypes.UUID, allowNull: false },
    chunkIndex: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    pageNumber: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    content: { type: DataTypes.TEXT, allowNull: false },
  }, { sequelize, modelName: 'chunk', tableName: 'chunks', underscored: true });
  return Chunk;
}
