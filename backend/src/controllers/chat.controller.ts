import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/auth.middleware';
import { answerQuestion } from '../services/rag.service';
import { Conversation, Message } from '../models';

export const chatSchema = z.object({
  question: z.string().trim().min(2).max(2000),
  conversationId: z.string().uuid().optional(),
});

export async function ask(req: AuthRequest, res: Response): Promise<void> {
  const result = await answerQuestion(req.userId!, req.body.question, req.body.conversationId);
  res.status(200).json(result);
}

export async function listConversations(req: AuthRequest, res: Response): Promise<void> {
  const conversations = await Conversation.findAll({
    where: { userId: req.userId },
    order: [['updatedAt', 'DESC']],
  });
  res.status(200).json({ conversations });
}

export async function getConversation(req: AuthRequest, res: Response): Promise<void> {
  const conversation = await Conversation.findOne({ where: { id: req.params.id, userId: req.userId } });
  if (!conversation) {
    res.status(404).json({ error: 'Not found', message: 'Conversation not found.' });
    return;
  }
  const messages = await Message.findAll({
    where: { conversationId: conversation.id },
    order: [['createdAt', 'ASC']],
  });
  res.status(200).json({ conversation, messages });
}
