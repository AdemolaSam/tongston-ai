import mongoose from "mongoose";
import { Post, Platform, PostStatus } from "../models/post";
import { File } from "../models/file";
import { logger } from "../config/logger";

interface CreatePostInput {
  title: string;
  content: string;
  hashtags?: string[];
  platforms?: Platform[];
  attachedFiles?: string[];
  owner: string;
  status?: PostStatus;
}

interface UpdatePostInput {
  title?: string;
  content?: string;
  hashtags?: string[];
  platforms?: Platform[];
  status?: PostStatus;
}

export class PostService {
  async createPost(input: CreatePostInput) {
    const safeAttachedFiles = await this.getApprovedFileIds(
      input.attachedFiles ?? [],
    );

    const post = await Post.create({
      title: input.title,
      content: input.content,
      hashtags: input.hashtags ?? [],
      platforms: input.platforms ?? [],
      attachedFiles: safeAttachedFiles,
      owner: input.owner,
      status: input.status ?? "draft",
    });

    logger.info("post_created", { postId: post._id, owner: input.owner });

    return post;
  }

  async getPosts(owner?: string) {
    const query = owner ? { owner } : {};
    return Post.find(query).populate("attachedFiles").sort({ createdAt: -1 });
  }

  async getPostById(id: string) {
    return Post.findById(id).populate("attachedFiles");
  }

  async updatePost(id: string, input: UpdatePostInput) {
    const post = await Post.findByIdAndUpdate(id, input, { new: true });

    if (!post) {
      throw new Error(`Post not found: ${id}`);
    }

    logger.info("post_updated", { postId: id });

    return post;
  }

  async acceptGeneratedPost(input: CreatePostInput) {
    return this.createPost({
      ...input,
      status: "draft",
    });
  }

  async attachMedia(postId: string, fileIds: string[]) {
    const safeAttachedFiles = await this.getApprovedFileIds(fileIds);

    const post = await Post.findByIdAndUpdate(
      postId,
      { attachedFiles: safeAttachedFiles },
      { new: true },
    ).populate("attachedFiles");

    if (!post) {
      throw new Error(`Post not found: ${postId}`);
    }

    logger.info("post_media_attached", {
      postId,
      requestedCount: fileIds.length,
      attachedCount: safeAttachedFiles.length,
    });

    return post;
  }

  async publishPost(id: string) {
    const post = await Post.findByIdAndUpdate(
      id,
      { status: "published" },
      { new: true },
    );

    if (!post) {
      throw new Error(`Post not found: ${id}`);
    }

    logger.info("post_published", { postId: id });

    return post;
  }

  private async getApprovedFileIds(fileIds: string[]) {
    if (!fileIds.length) return [];

    const validObjectIds = fileIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(id),
    );

    if (!validObjectIds.length) return [];

    const approvedFiles = await File.find({
      _id: { $in: validObjectIds },
      status: "approved",
    }).select("_id");

    return approvedFiles.map((file) => file._id);
  }
}

export const postService = new PostService();
