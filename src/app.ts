import express from "express";
import morgan from "morgan";
import { setupSwagger } from "./config/swagger";
import fileRoutes from "./routes/file.route";
import aiRoutes from "./routes/ai.route";
import postRoutes from "./routes/post.route";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(morgan("combined"));
// app.use(cors);

setupSwagger(app);

app.get("/health", (req, res) => {
  res.json({ status: "Healthy" });
});

app.use("/api/files", fileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/posts", postRoutes);

export default app;
