import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';

const UPLOAD_DIR = './uploads';

export const attendanceMulterOptions: MulterOptions = {
    storage: diskStorage({
        destination: (_req, _file, cb) => {
            if (!existsSync(UPLOAD_DIR)) {
                mkdirSync(UPLOAD_DIR, { recursive: true });
            }
            cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
            const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            cb(null, `wfh-${uniqueSuffix}${extname(file.originalname)}`);
        },
    }),
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/^image\/(jpeg|jpg|png)$/)) {
            return cb(
                new BadRequestException('Hanya file gambar JPG atau PNG yang diperbolehkan'),
                false,
            );
        }
        cb(null, true);
    },
};