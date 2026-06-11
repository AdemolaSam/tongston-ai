import mongoose, { Schema, Document } from "mongoose";

export type PostStatus = "draft" | "published";
export type Platform = "twitter" | "instagram" | "linkedin" | "facebook";

export interface IPost extends Document {
  title: string;
  content: string;
  hashtags: string[];
  platforms: Platform[];
  attachedFiles: mongoose.Types.ObjectId[];
  owner: string;
  status: PostStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    hashtags: [{ type: String }],
    platforms: [
      { type: String, enum: ["twitter", "instagram", "linkedin", "facebook"] },
    ],
    attachedFiles: [{ type: Schema.Types.ObjectId, ref: "File" }],
    owner: { type: String, required: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
  },
  { timestamps: true },
);

export const Post = mongoose.model<IPost>("Post", PostSchema);
