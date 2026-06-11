import { registry } from "../config/openapi";
import {
  uploadFileSchema,
  updateFileStatusSchema,
} from "../validators/file.validator";
import { z } from "zod";

const FileResponse = z.object({
  success: z.boolean(),
  data: z.object({
    _id: z.string(),
    name: z.string(),
    type: z.string(),
    size: z.number(),
    status: z.string(),
    s3Url: z.string(),
    createdAt: z.string(),
  }),
});

registry.registerPath({
  method: "post",
  path: "/files/upload",
  tags: ["Files"],
  summary: "Upload a file and trigger moderation pipeline",
  request: {
    body: { content: { "application/json": { schema: uploadFileSchema } } },
  },
  responses: {
    201: {
      description: "File uploaded, moderation in progress",
      content: { "application/json": { schema: FileResponse } },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/files",
  tags: ["Files"],
  summary: "Get all files with optional filters",
  request: {
    query: z.object({
      status: z
        .enum(["upload_initiated", "scan_in_progress", "approved", "rejected"])
        .optional(),
      type: z.enum(["image", "video", "audio", "document"]).optional(),
    }),
  },
  responses: {
    200: { description: "List of files" },
  },
});

registry.registerPath({
  method: "patch",
  path: "/files/{id}/status",
  tags: ["Files"],
  summary: "Update file moderation status (simulates AWS webhook)",
  request: {
    params: z.object({ id: z.string() }),
    body: {
      content: { "application/json": { schema: updateFileStatusSchema } },
    },
  },
  responses: {
    200: { description: "Status updated" },
    404: { description: "File not found" },
  },
});
