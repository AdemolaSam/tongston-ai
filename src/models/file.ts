import mongoose, { Schema, Document } from "mongoose";

export type FileStatus =
  | "upload_initiated"
  | "scan_in_progress"
  | "approved"
  | "rejected";
export type FileType = "image" | "video" | "audio" | "document";

export interface IFile extends Document {
  name: string;
  type: FileType;
  size: number;
  mimeType: string;
  s3Key: string;
  s3Url: string;
  status: FileStatus;
  uploadedBy: string;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FileSchema = new Schema<IFile>(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["image", "video", "audio", "document"],
      required: true,
    },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
    s3Key: { type: String, required: true },
    s3Url: { type: String, required: true },
    status: {
      type: String,
      enum: ["upload_initiated", "scan_in_progress", "approved", "rejected"],
      default: "upload_initiated",
    },
    uploadedBy: { type: String, required: true },
    rejectionReason: { type: String },
  },
  { timestamps: true },
);

FileSchema.index({ status: 1, type: 1 });

export const File = mongoose.model<IFile>("File", FileSchema);
