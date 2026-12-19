import fs from 'node:fs';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { AppError } from '../utils/AppError.js';

// Vercel's filesystem is read-only outside /tmp
export const UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/lintel-uploads'
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new AppError(400, 'Only JPG, PNG or WebP images are allowed.')),
});
