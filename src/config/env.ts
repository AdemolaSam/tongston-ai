import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = ["MONGO_URI", "PORT"];

for (let key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}.`);
  }
}

const aiProvider =
  process.env.AI_PROVIDER || (process.env.OPENAI_API_KEY ? "openai" : "gemini");
const aiApiKey =
  process.env.AI_API_KEY ||
  process.env.OPENAI_API_KEY ||
  process.env.GEMINI_API_KEY;

if (!aiApiKey) {
  throw new Error(
    "Provide one of AI_API_KEY, OPENAI_API_KEY or GEMINI_API_KEY",
  );
}

const defaultAIBaseURL =
  aiProvider === "gemini"
    ? "https://generativelanguage.googleapis.com/v1beta/openai/"
    : undefined;

export const env = {
  port: process.env.PORT || "8000",
  mongoURI: process.env.MONGO_URI as string,
  aiProvider,
  aiApiKey,
  aiBaseURL: process.env.AI_BASE_URL || defaultAIBaseURL,
  aiModel:
    process.env.AI_MODEL ||
    (aiProvider === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini"),
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS || 12000),
  debug: process.env.DEBUG === "true",
  env: process.env.ENV || "development",
  s3: {
    accessKey: process.env.S3_ACCESS_KEY || "",
    secretKey: process.env.S3_SECRET_KEY || "",
    region: process.env.S3_REGION || "",
    bucketName: process.env.S3_BUCKET_NAME || "",
  },
};
