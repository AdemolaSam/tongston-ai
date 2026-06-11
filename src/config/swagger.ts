// src/config/swagger.ts
import swaggerUi from "swagger-ui-express";
import { Express } from "express";
import { generateOpenAPIDocument } from "./openapi";
import "../docs/file.docs";
import "../docs/ai.docs";
import "../docs/post.docs";

export const setupSwagger = (app: Express) => {
  const document = generateOpenAPIDocument();
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document));
};
