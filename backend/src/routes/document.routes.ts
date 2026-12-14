import { Router } from 'express';
import { list, remove, upload } from '../controllers/document.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { upload as uploadMiddleware } from '../middlewares/upload.middleware';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();

router.use(requireAuth);
router.get('/', asyncHandler(list));
router.post('/', uploadMiddleware.single('file'), asyncHandler(upload));
router.delete('/:id', asyncHandler(remove));

export default router;
