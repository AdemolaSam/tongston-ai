import { registry } from "../config/openapi";
import {
  generatePostSchema,
  suggestHashtagsSchema,
  recommendMediaSchema,
  improveContentSchema,
  relatedPostIdeasSchema,
} from "../validators/ai.validator";
import { z } from "zod";

registry.registerPath({
  method: "post",
  path: "/ai/generate-post",
  tags: ["AI"],
  summary: "Generate post content from a topic",
  request: {
    body: { content: { "application/json": { schema: generatePostSchema } } },
  },
  responses: {
    200: {
      description: "Generated post content",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: z.object({
              main: z.string(),
              variations: z.array(z.string()),
              tone: z.string(),
              fallback: z.boolean(),
            }),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/ai/suggest-hashtags",
  tags: ["AI"],
  summary: "Suggest hashtags for post content",
  request: {
    body: {
      content: { "application/json": { schema: suggestHashtagsSchema } },
    },
  },
  responses: {
    200: { description: "Array of suggested hashtags" },
  },
});

registry.registerPath({
  method: "post",
  path: "/ai/recommend-media",
  tags: ["AI"],
  summary: "Recommend approved media files based on post content",
  request: {
    body: { content: { "application/json": { schema: recommendMediaSchema } } },
  },
  responses: {
    200: {
      description:
        "Ranked list of recommended files, or an empty array if no files are found",
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/ai/improve-content",
  tags: ["AI"],
  summary: "Improve existing post content",
  request: {
    body: { content: { "application/json": { schema: improveContentSchema } } },
  },
  responses: {
    200: { description: "Improved post content" },
    503: { description: "AI service unavailable" },
  },
});

registry.registerPath({
  method: "post",
  path: "/ai/related-post-ideas",
  tags: ["AI"],
  summary: "Generate related post ideas from existing content",
  request: {
    body: {
      content: { "application/json": { schema: relatedPostIdeasSchema } },
    },
  },
  responses: {
    200: { description: "Related post ideas" },
  },
});
