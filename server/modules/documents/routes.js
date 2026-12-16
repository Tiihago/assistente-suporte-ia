import { Router } from 'express';
import multer from 'multer';
import { AppError } from '../../errors.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

export function documentsRoutes(service, requireAdmin) {
  return Router()
    .get('/', async (_req, res) => res.json({ documents: await service.list() }))
    .post('/', requireAdmin, upload.single('file'), async (req, res) => {
      if (!req.file) throw new AppError(400, 'FILE_REQUIRED', 'Escolha um arquivo.');
      // O navegador manda o nome em UTF-8 e o multer lê como latin1.
      const filename = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      const { document, created } = await service.ingest({ buffer: req.file.buffer, filename });
      res.status(created ? 201 : 200).json({ document, created });
    });
}
