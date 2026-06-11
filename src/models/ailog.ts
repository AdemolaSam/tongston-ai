import mongoose, { Schema, Document } from "mongoose";

export type AIEndpoint =
  | "generate-post"
  | "recommend-media"
  | "suggest-hashtags"
  | "improve-content"
  | "related-post-ideas";

export interface IAILog extends Document {
  endpoint: AIEndpoint;
  prompt: string;
  response: string;
  latencyMs: number;
  fallback: boolean;
  error?: string;
  createdAt: Date;
}

const AILogSchema = new Schema<IAILog>(
  {
    endpoint: {
      type: String,
      enum: [
        "generate-post",
        "recommend-media",
        "suggest-hashtags",
        "improve-content",
        "related-post-ideas",
      ],
      required: true,
    },
    prompt: { type: String, required: true },
    response: { type: String, required: true },
    latencyMs: { type: Number, required: true },
    fallback: { type: Boolean, default: false },
    error: { type: String },
  },
  { timestamps: true, capped: { size: 10485760, max: 1000 } },
);

export const AILog = mongoose.model<IAILog>("AILog", AILogSchema);
