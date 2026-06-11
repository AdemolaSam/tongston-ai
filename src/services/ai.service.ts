// src/services/ai.service.ts
import OpenAI from "openai";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { AILog } from "../models/ailog";
import { File } from "../models/file";

type AIEndpoint =
  | "generate-post"
  | "recommend-media"
  | "suggest-hashtags"
  | "improve-content"
  | "related-post-ideas";

export class AIService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: env.aiApiKey,
      ...(env.aiBaseURL ? { baseURL: env.aiBaseURL } : {}),
    });
  }

  private async _withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    label: string,
  ): Promise<T> {
    let timeout: NodeJS.Timeout;

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => {
        reject(new Error(`${label} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
    });

    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      clearTimeout(timeout!);
    }
  }

  private async _callLLM(
    messages: { system: string; user: string },
    endpoint: AIEndpoint,
  ): Promise<string> {
    const start = Date.now();

    const response = await this._withTimeout(
      this.openai.chat.completions.create({
        model: env.aiModel,
        messages: [
          { role: "system", content: messages.system },
          { role: "user", content: messages.user },
        ],
        max_tokens: 1000,
      }),
      env.aiTimeoutMs,
      endpoint,
    );

    const content = response.choices[0].message.content ?? "";
    const latencyMs = Date.now() - start;

    logger.info("llm_call_success", { endpoint, latencyMs });

    // persist AI log — fire and forget
    AILog.create({
      endpoint,
      prompt: messages.user,
      response: content,
      latencyMs,
      fallback: false,
    }).catch((err) => logger.error("ai_log_write_failed", { err }));

    return content;
  }

  private async _logFallback(
    endpoint: AIEndpoint,
    prompt: string,
    error: string,
  ) {
    logger.warn("llm_fallback", { endpoint, error });
    AILog.create({
      endpoint,
      prompt,
      response: "fallback",
      latencyMs: 0,
      fallback: true,
      error,
    }).catch((err) => logger.error("ai_log_write_failed", { err }));
  }

  private _buildPostPrompt(topic: string, fileContext?: string) {
    return {
      system: `You are a social media content writer.
Return a JSON object with this exact shape:
{ "main": string, "variations": string[], "tone": string }
Return only JSON, no markdown.`,
      user: fileContext
        ? `Topic: ${topic}\n\nAvailable media context:\n${fileContext}`
        : `Topic: ${topic}`,
    };
  }

  private _buildHashtagPrompt(content: string) {
    return {
      system: `You are a hashtag specialist.
Return a JSON array of 5-10 relevant hashtags.
Return only a JSON array, no markdown.`,
      user: content,
    };
  }

  private _buildMediaRecommendationPrompt(
    postContent: string,
    fileList: string,
  ) {
    return {
      system: `You are a media recommendation engine.
You will receive post content and a list of available approved media files.
Return a JSON array of file IDs ranked by relevance to the post content, most relevant first.
Return only a JSON array of IDs, no markdown. If nothing is relevant return an empty array.`,
      user: `Post content: ${postContent}\n\nAvailable files:\n${fileList}`,
    };
  }

  private _buildImproveContentPrompt(content: string, tone?: string) {
    return {
      system: `You are a social media editor.
  Return a JSON object with this exact shape:
  {
    "improved": string,
    "changes": string[],
    "tone": string
  }
  Return only JSON, no markdown.`,
      user: tone
        ? `Improve this content using a ${tone} tone:\n\n${content}`
        : `Improve this content:\n\n${content}`,
    };
  }

  private _buildRelatedIdeasPrompt(content: string, count = 5) {
    return {
      system: `You are a social media strategist.
  Return a JSON array of related post ideas.
  Each item must have this shape:
  {
    "title": string,
    "angle": string,
    "suggestedPlatform": string
  }
  Return only JSON, no markdown.`,
      user: `Generate ${count} related post ideas based on this content:\n\n${content}`,
    };
  }

  private _extractKeywords(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(" ")
      .filter((w) => w.length > 3);
  }

  public async generateContent(topic: string, fileContext?: string) {
    if (!topic || topic.trim().length < 3) {
      return { fallback: true, message: "Topic too short to generate content" };
    }

    try {
      const { system, user } = this._buildPostPrompt(topic, fileContext);
      const raw = await this._callLLM({ system, user }, "generate-post");
      return { fallback: false, ...JSON.parse(raw) };
    } catch (err: any) {
      await this._logFallback("generate-post", topic, err.message);
      return {
        fallback: true,
        message: "AI service unavailable. Try again shortly.",
      };
    }
  }

  public async suggestHashtags(content: string): Promise<string[]> {
    if (!content || content.trim().length < 3) {
      return [];
    }

    try {
      const { system, user } = this._buildHashtagPrompt(content);
      const raw = await this._callLLM({ system, user }, "suggest-hashtags");
      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
        .slice(0, 10);
    } catch (err: any) {
      await this._logFallback("suggest-hashtags", content, err.message);
      return [];
    }
  }

  public async recommendMedia(postContent: string) {
    if (!postContent || postContent.trim().length < 3) {
      return {
        files: [],
        source: "none",
        message: "Post content too short to recommend media",
      };
    }

    const keywords = this._extractKeywords(postContent);
    const regexes = keywords.map((k) => new RegExp(k, "i"));

    const candidateFiles = await File.find({
      status: "approved",
      $or: [{ name: { $in: regexes } }],
    })
      .limit(20)
      .lean();

    if (!candidateFiles.length) {
      return {
        files: [],
        source: "none",
        message: "No approved files matched the post content",
      };
    }

    try {
      const fileList = candidateFiles
        .map((f) => `ID: ${f._id} | Name: ${f.name} | Type: ${f.type}`)
        .join("\n");

      const { system, user } = this._buildMediaRecommendationPrompt(
        postContent,
        fileList,
      );

      const raw = await this._callLLM({ system, user }, "recommend-media");
      const rankedIds = JSON.parse(raw);

      if (!Array.isArray(rankedIds) || !rankedIds.length) {
        return {
          files: candidateFiles,
          source: "keyword_fallback",
          message:
            "AI returned no ranking; using keyword-matched approved files",
        };
      }

      const rankedFiles = await File.find({
        _id: { $in: rankedIds },
        status: "approved",
      }).lean();

      const orderedFiles = rankedIds
        .map((id: string) => rankedFiles.find((f) => f._id.toString() === id))
        .filter(Boolean);

      return {
        files: orderedFiles.length ? orderedFiles : candidateFiles,
        source: orderedFiles.length ? "ai_ranked" : "keyword_fallback",
      };
    } catch (err: any) {
      await this._logFallback("recommend-media", postContent, err.message);

      return {
        files: candidateFiles,
        source: "keyword_fallback",
        message:
          "AI ranking unavailable; returned keyword-matched approved files instead",
      };
    }
  }

  public async improveContent(content: string, tone?: string) {
    if (!content || content.trim().length < 3) {
      return {
        fallback: true,
        message: "Content too short to improve",
      };
    }

    try {
      const { system, user } = this._buildImproveContentPrompt(content, tone);
      const raw = await this._callLLM({ system, user }, "improve-content");

      return {
        fallback: false,
        ...JSON.parse(raw),
      };
    } catch (err: any) {
      await this._logFallback("improve-content", content, err.message);

      return {
        fallback: true,
        message: "AI service unavailable. Try again shortly.",
      };
    }
  }

  public async relatedPostIdeas(content: string, count = 5) {
    if (!content || content.trim().length < 3) {
      return [];
    }

    try {
      const { system, user } = this._buildRelatedIdeasPrompt(content, count);
      const raw = await this._callLLM({ system, user }, "related-post-ideas");
      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed)) return [];

      return parsed.slice(0, count);
    } catch (err: any) {
      await this._logFallback("related-post-ideas", content, err.message);
      return [];
    }
  }
}

export const aiService = new AIService();
