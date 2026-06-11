import { registry } from "../config/openapi";
import {
  createPostSchema,
  updatePostSchema,
  acceptGeneratedPostSchema,
  attachMediaSchema,
} from "../validators/post.validator";
import { z } from "zod";

const PostResponse = z.object({
  success: z.boolean(),
  data: z.object({
    _id: z.string(),
    title: z.string(),
    content: z.string(),
    hashtags: z.array(z.string()),
    platforms: z.array(z.string()),
    attachedFiles: z.array(z.any()),
    owner: z.string(),
    status: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});

registry.registerPath({
  method: "get",
  path: "/posts",
  tags: ["Posts"],
  summary: "Get posts with optional owner filter",
  request: {
    query: z.object({ owner: z.string().optional() }),
  },
  responses: {
    200: { description: "List of posts" },
  },
});

registry.registerPath({
  method: "get",
  path: "/posts/{id}",
  tags: ["Posts"],
  summary: "Get a post by ID",
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: { description: "Post found", content: { "application/json": { schema: PostResponse } } },
    404: { description: "Post not found" },
  },
});

registry.registerPath({
  method: "post",
  path: "/posts",
  tags: ["Posts"],
  summary: "Create a post",
  request: {
    body: { content: { "application/json": { schema: createPostSchema } } },
  },
  responses: {
    201: { description: "Post created", content: { "application/json": { schema: PostResponse } } },
  },
});

registry.registerPath({
  method: "post",
  path: "/posts/accept-generated",
  tags: ["Posts"],
  summary: "Accept generated AI content and save it as a draft post",
  request: {
    body: {
      content: { "application/json": { schema: acceptGeneratedPostSchema } },
    },
  },
  responses: {
    201: { description: "Generated post accepted" },
  },
});

registry.registerPath({
  method: "patch",
  path: "/posts/{id}",
  tags: ["Posts"],
  summary: "Update a post",
  request: {
    params: z.object({ id: z.string() }),
    body: { content: { "application/json": { schema: updatePostSchema } } },
  },
  responses: {
    200: { description: "Post updated" },
  },
});

registry.registerPath({
  method: "patch",
  path: "/posts/{id}/media",
  tags: ["Posts"],
  summary: "Attach approved media files to a post",
  request: {
    params: z.object({ id: z.string() }),
    body: { content: { "application/json": { schema: attachMediaSchema } } },
  },
  responses: {
    200: { description: "Approved media attached" },
  },
});

registry.registerPath({
  method: "post",
  path: "/posts/{id}/publish",
  tags: ["Posts"],
  summary: "Publish a post",
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: { description: "Post published" },
  },
});
