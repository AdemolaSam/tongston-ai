import mongoose from "mongoose";
import { logger } from "./logger";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    logger.info("MongoDB connected");
  } catch (error) {
    logger.error("DB connection failed", error);
    process.exit(1);
  }
};
