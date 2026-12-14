import fs from 'node:fs';
import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { deleteDocument, listDocuments, uploadDocument } from '../services/document.service';

export async function list(req: AuthRequest, res: Response): Promise<void> {
  res.status(200).json({ documents: await listDocuments(req.userId!) });
}

export async function upload(req: AuthRequest, res: Response): Promise<void> {
  if (!req.file) {
    res.status(400).json({ error: 'Validation error', message: 'Choose a PDF, DOCX, TXT, or Markdown file.' });
    return;
  }

  try {
    const document = await uploadDocument(req.userId!, req.file);
    const status = document.status === 'ready' ? 201 : 422;
    res.status(status).json({
      document,
      message: document.status === 'ready'
        ? 'Document uploaded and indexed.'
        : 'The document was saved but no readable text could be indexed.',
    });
  } catch (error) {
    fs.unlinkSync(req.file.path);
    throw error;
  }
}

export async function remove(req: AuthRequest, res: Response): Promise<void> {
  await deleteDocument(req.userId!, req.params.id);
  res.status(200).json({ message: 'Document deleted.' });
}
