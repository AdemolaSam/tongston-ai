import { Request, Response, NextFunction } from "express";
import { aiService } from "../services/ai.service";

export const generatePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { topic, fileContext } = req.body;
    const result = await aiService.generateContent(topic, fileContext);

    if (result.fallback) {
      res.status(503).json({ success: false, message: result.message });
      return;
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const suggestHashtags = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { content } = req.body;
    const hashtags = await aiService.suggestHashtags(content);

    res.json({ success: true, data: { hashtags } });
  } catch (error) {
    next(error);
  }
};

export const recommendMedia = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { postContent } = req.body;
    const result = await aiService.recommendMedia(postContent);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const improveContent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { content, tone } = req.body;
    const result = await aiService.improveContent(content, tone);

    if (result.fallback) {
      res.status(503).json({
        success: false,
        message: result.message,
      });
      return;
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const relatedPostIdeas = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { content, count } = req.body;
    const ideas = await aiService.relatedPostIdeas(content, count);

    res.json({
      success: true,
      data: {
        ideas,
      },
    });
  } catch (error) {
    next(error);
  }
};
