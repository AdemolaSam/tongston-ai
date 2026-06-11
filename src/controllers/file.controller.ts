import { Request, Response, NextFunction } from "express";
import { fileService } from "../services/file.service";
import { FileStatus, FileType } from "../models/file";

export const getFiles = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const status = req.query.status as FileStatus | undefined;
    const type = req.query.type as FileType | undefined;

    const files = await fileService.getFiles({ status, type });

    res.json({ success: true, count: files.length, data: files });
  } catch (error) {
    next(error);
  }
};

export const getFileById = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const file = await fileService.getFileById(req.params.id);

    if (!file) {
      res.status(404).json({ success: false, message: "File not found" });
      return;
    }

    res.json({ success: true, data: file });
  } catch (error) {
    next(error);
  }
};

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, type, size, mimeType, s3Key, s3Url } = req.body;

    const file = await fileService.createFile({
      name,
      type,
      size,
      mimeType,
      s3Key,
      s3Url,
      uploadedBy: req.body.uploadedBy ?? "system",
    });

    // fire and forget — don't await
    fileService.simulateModeration(file._id.toString());

    res.status(201).json({
      success: true,
      message: "File uploaded. Moderation in progress.",
      data: file,
    });
  } catch (error) {
    next(error);
  }
};

export const updateFileStatus = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, rejectionReason } = req.body;
    const file = await fileService.updateFileStatus(
      req.params.id,
      status,
      rejectionReason,
    );

    res.json({ success: true, data: file });
  } catch (error) {
    next(error);
  }
};

export const getApprovedFiles = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const type = req.query.type as FileType | undefined;
    const files = await fileService.getApprovedFiles(type);

    res.json({ success: true, count: files.length, data: files });
  } catch (error) {
    next(error);
  }
};

export const getAssetPickerFiles = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const type = req.query.type as FileType | undefined;
    const files = await fileService.getApprovedFiles(type);

    const categorized = {
      images: files.filter((file) => file.type === "image"),
      videos: files.filter((file) => file.type === "video"),
      audio: files.filter((file) => file.type === "audio"),
      documents: files.filter((file) => file.type === "document"),
    };

    res.json({
      success: true,
      data: {
        all: files,
        categorized,
      },
    });
  } catch (error) {
    next(error);
  }
};
