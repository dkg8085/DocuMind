import { sequelize } from '../config/database';
import { initUser, User } from './User';
import { initDocument, Document } from './Document';
import { initChunk, Chunk } from './Chunk';
import { initConversation, Conversation } from './Conversation';
import { initMessage, Message } from './Message';

initUser(sequelize);
initDocument(sequelize);
initChunk(sequelize);
initConversation(sequelize);
initMessage(sequelize);

User.hasMany(Document, { foreignKey: 'userId', onDelete: 'CASCADE' });
Document.belongsTo(User, { foreignKey: 'userId' });
Document.hasMany(Chunk, { foreignKey: 'documentId', onDelete: 'CASCADE' });
Chunk.belongsTo(Document, { foreignKey: 'documentId' });
User.hasMany(Conversation, { foreignKey: 'userId', onDelete: 'CASCADE' });
Conversation.belongsTo(User, { foreignKey: 'userId' });
Conversation.hasMany(Message, { foreignKey: 'conversationId', onDelete: 'CASCADE' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });

export async function initializeDatabase(): Promise<void> {
  await sequelize.sync();
}

export { sequelize, User, Document, Chunk, Conversation, Message };
