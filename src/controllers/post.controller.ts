import { Request, Response, NextFunction } from "express";
import { postService } from "../services/post.service";

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.createPost(req.body);

    res.status(201).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const acceptGeneratedPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.acceptGeneratedPost(req.body);

    res.status(201).json({
      success: true,
      message: "Generated post accepted and saved as draft",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const getPosts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const owner = req.query.owner as string | undefined;
    const posts = await postService.getPosts(owner);

    res.json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.getPostById(req.params.id);

    if (!post) {
      res.status(404).json({
        success: false,
        message: "Post not found",
      });
      return;
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.updatePost(req.params.id, req.body);

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const attachMedia = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.attachMedia(req.params.id, req.body.fileIds);

    res.json({
      success: true,
      message: "Approved media attached to post",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const publishPost = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const post = await postService.publishPost(req.params.id);

    res.json({
      success: true,
      message: "Post published",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};
