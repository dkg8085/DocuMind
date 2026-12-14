import { Router } from 'express';
import { ask, chatSchema, getConversation, listConversations } from '../controllers/chat.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();

router.use(requireAuth);
router.get('/conversations', asyncHandler(listConversations));
router.get('/conversations/:id', asyncHandler(getConversation));
router.post('/', validateBody(chatSchema), asyncHandler(ask));

export default router;
