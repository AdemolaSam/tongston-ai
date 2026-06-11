import { File, FileStatus, FileType } from "../models/file";
import { logger } from "../config/logger";

interface FileFilters {
  status?: FileStatus;
  type?: FileType;
}

interface CreateFileInput {
  name: string;
  type: FileType;
  size: number;
  mimeType: string;
  s3Key: string;
  s3Url: string;
  uploadedBy: string;
}

export class FileService {
  async createFile(input: CreateFileInput) {
    const file = await File.create({
      ...input,
      status: "upload_initiated",
    });
    logger.info("file_created", { fileId: file._id, name: file.name });
    return file;
  }

  async getFiles(filters: FileFilters = {}) {
    const query: Record<string, string> = {};

    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;

    return File.find(query).sort({ createdAt: -1 });
  }

  async getApprovedFiles(type?: FileType) {
    const query: Record<string, string> = { status: "approved" };
    if (type) query.type = type;
    return File.find(query).sort({ createdAt: -1 });
  }

  async getFileById(id: string) {
    return File.findById(id);
  }

  async updateFileStatus(
    id: string,
    status: FileStatus,
    rejectionReason?: string,
  ) {
    const update: Record<string, string> = { status };
    if (status === "rejected" && rejectionReason) {
      update.rejectionReason = rejectionReason;
    }

    const file = await File.findByIdAndUpdate(id, update, { new: true });

    if (!file) throw new Error(`File not found: ${id}`);

    logger.info("file_status_updated", { fileId: id, status });
    return file;
  }

  // Simulating AWS Lambda file moderation/scanning
  async simulateModeration(fileId: string) {
    logger.info("moderation_started", { fileId });

    setTimeout(async () => {
      await this.updateFileStatus(fileId, "scan_in_progress");
      logger.info("moderation_scanning", { fileId });

      setTimeout(async () => {
        // 80% approval rate simulation
        const approved = Math.random() > 0.2;
        const status = approved ? "approved" : "rejected";
        const rejectionReason = approved
          ? undefined
          : "Content policy violation";

        await this.updateFileStatus(fileId, status, rejectionReason);
        logger.info("moderation_complete", { fileId, status });
      }, 5000);
    }, 3000);
  }

  async getApprovedFilesForRecommendation(keywords: string[]) {
    if (!keywords.length) return [];

    const regexes = keywords.map((k) => new RegExp(k, "i"));

    return File.find({
      status: "approved",
      $or: [{ name: { $in: regexes } }],
    })
      .limit(10)
      .sort({ createdAt: -1 });
  }
}

export const fileService = new FileService();
