import { NextFunction, Request, Response } from "express";
import multer, { MulterError } from "multer";
import { BadRequestException } from "../exceptions";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) return callback(new BadRequestException("Only images are allowed"));
    callback(null, true);
  },
});

export const uploadImage = (req: Request, res: Response, next: NextFunction) => {
  upload.single("image")(req, res, (error) => {
    if (error instanceof MulterError) return next(new BadRequestException(error.message));
    if (error) return next(error);
    if (!req.file) return next(new BadRequestException("Image is required"));
    next();
  });
};
