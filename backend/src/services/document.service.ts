import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Express } from 'express';
import { Document, Chunk, Conversation, Message, sequelize } from '../models';
import { env } from '../config/env';
import { extractDocumentText } from '../utils/documentText';
import { chunkPages } from '../utils/chunker';
import { containsDocumentSource } from '../utils/sourceReferences';

export type DocumentRecord = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  sha256: string;
  version: number;
  status: string;
  createdAt: Date;
};

export async function listDocuments(userId: string): Promise<DocumentRecord[]> {
  const documents = await Document.findAll({
    where: { userId, active: true },
    order: [['createdAt', 'DESC']],
  });
  return documents.map(toDocumentRecord);
}

export async function uploadDocument(userId: string, file: Express.Multer.File): Promise<DocumentRecord> {
  const buffer = await fs.readFile(file.path);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  const duplicate = await Document.findOne({
    where: { userId, sha256, active: true, status: 'ready' },
  });
  if (duplicate) {
    await removeFileIfPresent(file.path);
    return toDocumentRecord(duplicate);
  }

  const previous = await Document.findOne({
    where: { userId, name: file.originalname, active: true },
  });
  const version = previous ? previous.version + 1 : 1;

  if (previous) {
    await deleteDocument(userId, previous.id);
  }

  const document = await Document.create({
    userId,
    name: file.originalname,
    storedName: path.basename(file.path),
    mimeType: file.mimetype,
    size: file.size,
    sha256,
    version,
    status: 'processing',
    active: true,
  });

  try {
    const pages = await extractDocumentText(buffer, file.mimetype, file.originalname);
    const chunks = chunkPages(pages);
    if (chunks.length === 0) throw new Error('No readable text was found in this document.');

    await Chunk.bulkCreate(chunks.map((chunk) => ({
      ...chunk,
      documentId: document.id,
    })));
    await document.update({ status: 'ready' });
  } catch (error) {
    await document.update({
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : 'Document processing failed.',
    });
  }

  return toDocumentRecord(document);
}

export async function deleteDocument(userId: string, documentId: string): Promise<void> {
  const document = await Document.findOne({ where: { id: documentId, userId } });
  if (!document) {
    const error = new Error('Document not found.') as Error & { status: number };
    error.status = 404;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    const conversations = await Conversation.findAll({
      where: { userId },
      attributes: ['id'],
      transaction,
    });
    const conversationIds = conversations.map((conversation) => conversation.id);
    const messages = conversationIds.length
      ? await Message.findAll({
        where: { conversationId: conversationIds },
        attributes: ['conversationId', 'sources'],
        transaction,
      })
      : [];
    const conversationsToRemove = new Set(
      messages
        .filter((message) => containsDocumentSource(message.sources, document.id))
        .map((message) => message.conversationId),
    );

    if (conversationsToRemove.size > 0) {
      const affectedIds = [...conversationsToRemove];
      await Message.destroy({ where: { conversationId: affectedIds }, transaction });
      await Conversation.destroy({ where: { id: affectedIds, userId }, transaction });
    }

    await Chunk.destroy({ where: { documentId: document.id }, transaction });
    await document.destroy({ transaction });
  });
  await removeFileIfPresent(path.resolve(env.uploadDir, document.storedName));
}

async function removeFileIfPresent(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}

export function toDocumentRecord(document: Document): DocumentRecord {
  return {
    id: document.id,
    name: document.name,
    mimeType: document.mimeType,
    size: document.size,
    sha256: document.sha256,
    version: document.version,
    status: document.status,
    createdAt: document.createdAt,
  };
}
