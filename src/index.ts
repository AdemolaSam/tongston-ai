import "./config/env";
import "./models/file";
import "./models/ailog";
import "./models/post";
import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";

connectDB().then(() => {
  app.listen(env.port, () =>
    console.log(`Server is running on port ${env.port}`),
  );
});
