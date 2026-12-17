import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { UPLOADS_DIR } from '../config/env.js';
import { fnGetSystemConfigNumber, fnGetSystemConfigValue, fnParseStringList } from '../database/functions.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const requested = req.query.folder || req.body?.folder || '';
    let folder = 'thumbnails';
    if (requested === 'videos' || file.mimetype.startsWith('video/')) {
      folder = 'videos';
    } else if (requested === 'avatars') {
      folder = 'avatars';
    }
    const target = path.join(UPLOADS_DIR, folder);
    fs.mkdirSync(target, { recursive: true });
    cb(null, target);
  },
  filename: (_req, file, cb) => {
    const ext =
      path.extname(file.originalname).toLowerCase() ||
      (file.mimetype.startsWith('video/') ? '.mp4' : '.png');
    const safeBase =
      path
        .basename(file.originalname, path.extname(file.originalname))
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 40) || 'media';
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

export function dynamicUploadSingle(fieldName = 'file') {
  return (req, res, next) => {
    const maxMb = fnGetSystemConfigNumber('max_upload_mb', 250);
    const videoExts = fnParseStringList(
      fnGetSystemConfigValue('allowed_video_extensions', 'mp4,mov,webm,m4v')
    ).map((e) => e.toLowerCase());
    const imageExts = fnParseStringList(
      fnGetSystemConfigValue('allowed_image_extensions', 'jpg,jpeg,png,webp,gif')
    ).map((e) => e.toLowerCase());
    const allowedSet = new Set([...videoExts, ...imageExts]);

    const uploader = multer({
      storage,
      limits: {
        fileSize: maxMb * 1024 * 1024,
      },
      fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
        const ok =
          file.mimetype.startsWith('video/') ||
          file.mimetype.startsWith('image/') ||
          allowedSet.has(ext);
        if (!ok) {
          return cb(
            new Error(
              `Unsupported file type. Allowed videos (${videoExts.join(', ')}) and images (${imageExts.join(', ')}).`
            )
          );
        }
        cb(null, true);
      },
    }).single(fieldName);

    uploader(req, res, next);
  };
}
