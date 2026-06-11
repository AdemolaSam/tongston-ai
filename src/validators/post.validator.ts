import { z } from "zod";

const platformSchema = z.enum(["twitter", "instagram", "linkedin", "facebook"]);

export const createPostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(3),
  hashtags: z.array(z.string()).optional(),
  platforms: z.array(platformSchema).optional(),
  attachedFiles: z.array(z.string()).optional(),
  owner: z.string().min(1),
  status: z.enum(["draft", "published"]).optional(),
});

export const acceptGeneratedPostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(3),
  hashtags: z.array(z.string()).optional(),
  platforms: z.array(platformSchema).optional(),
  attachedFiles: z.array(z.string()).optional(),
  owner: z.string().min(1),
});

export const updatePostSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(3).optional(),
  hashtags: z.array(z.string()).optional(),
  platforms: z.array(platformSchema).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export const attachMediaSchema = z.object({
  fileIds: z.array(z.string()).default([]),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type AttachMediaInput = z.infer<typeof attachMediaSchema>;
