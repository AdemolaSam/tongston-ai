// src/validators/file.validator.ts
import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { registry } from "../config/openapi";

extendZodWithOpenApi(z);

export const uploadFileSchema = z.object({
  name: z.string().min(1).openapi({ example: "campaign-banner.png" }),
  type: z
    .enum(["image", "video", "audio", "document"])
    .openapi({ example: "image" }),
  size: z.number().positive().openapi({ example: 204800 }),
  mimeType: z.string().min(1).openapi({ example: "image/png" }),
  s3Key: z.string().min(1).openapi({ example: "uploads/campaign-banner.png" }),
  s3Url: z.string().url().openapi({
    example: "https://bucket.s3.amazonaws.com/campaign-banner.png",
  }),
});

export const updateFileStatusSchema = z.object({
  status: z
    .enum(["upload_initiated", "scan_in_progress", "approved", "rejected"])
    .openapi({ example: "approved" }),
  rejectionReason: z
    .string()
    .optional()
    .openapi({ example: "Content policy violation" }),
});

// registering schemas so they appear in the OpenAPI components
registry.register("UploadFile", uploadFileSchema);
registry.register("UpdateFileStatus", updateFileStatusSchema);
