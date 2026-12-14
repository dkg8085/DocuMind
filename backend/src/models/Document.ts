import { DataTypes, Model, Sequelize } from 'sequelize';

export type DocumentStatus = 'processing' | 'ready' | 'failed';

export class Document extends Model {
  declare id: string;
  declare userId: string;
  declare name: string;
  declare storedName: string;
  declare mimeType: string;
  declare size: number;
  declare sha256: string;
  declare version: number;
  declare status: DocumentStatus;
  declare active: boolean;
  declare errorMessage: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initDocument(sequelize: Sequelize): typeof Document {
  Document.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    storedName: { type: DataTypes.STRING(255), allowNull: false },
    mimeType: { type: DataTypes.STRING(120), allowNull: false },
    size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    sha256: { type: DataTypes.STRING(64), allowNull: false },
    version: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    status: { type: DataTypes.ENUM('processing', 'ready', 'failed'), allowNull: false, defaultValue: 'processing' },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    errorMessage: { type: DataTypes.TEXT, allowNull: true },
  }, { sequelize, modelName: 'document', tableName: 'documents', underscored: true });
  return Document;
}
