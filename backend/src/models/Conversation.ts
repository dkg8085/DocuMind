import { DataTypes, Model, Sequelize } from 'sequelize';

export class Conversation extends Model {
  declare id: string;
  declare userId: string;
  declare title: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initConversation(sequelize: Sequelize): typeof Conversation {
  Conversation.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING(160), allowNull: false, defaultValue: 'New conversation' },
  }, { sequelize, modelName: 'conversation', tableName: 'conversations', underscored: true });
  return Conversation;
}
