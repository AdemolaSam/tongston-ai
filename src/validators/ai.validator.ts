import { z } from "zod";

export const generatePostSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  fileContext: z.string().optional(),
});

export const suggestHashtagsSchema = z.object({
  content: z.string().min(3, "Content must be at least 3 characters"),
});

export const recommendMediaSchema = z.object({
  postContent: z.string().min(3, "Post content must be at least 3 characters"),
});

export const improveContentSchema = z.object({
  content: z.string().min(3, "Content must be at least 3 characters"),
  tone: z.string().optional(),
});

export const relatedPostIdeasSchema = z.object({
  content: z.string().min(3, "Content must be at least 3 characters"),
  count: z.number().int().min(1).max(10).optional(),
});

export type GeneratePostInput = z.infer<typeof generatePostSchema>;
export type SuggestHashtagsInput = z.infer<typeof suggestHashtagsSchema>;
export type RecommendMediaInput = z.infer<typeof recommendMediaSchema>;
export type ImproveContentInput = z.infer<typeof improveContentSchema>;
export type RelatedPostIdeasInput = z.infer<typeof relatedPostIdeasSchema>;
