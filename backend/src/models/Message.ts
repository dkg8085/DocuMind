import { DataTypes, Model, Sequelize } from 'sequelize';

export type MessageRole = 'user' | 'assistant';

export class Message extends Model {
  declare id: string;
  declare conversationId: string;
  declare role: MessageRole;
  declare content: string;
  declare sources: unknown;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initMessage(sequelize: Sequelize): typeof Message {
  Message.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    conversationId: { type: DataTypes.UUID, allowNull: false },
    role: { type: DataTypes.ENUM('user', 'assistant'), allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    sources: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  }, { sequelize, modelName: 'message', tableName: 'messages', underscored: true });
  return Message;
}
