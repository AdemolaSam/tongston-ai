import { Router } from "express";
import {
  generatePost,
  suggestHashtags,
  recommendMedia,
  improveContent,
  relatedPostIdeas,
} from "../controllers/ai.controller";

import { validate } from "../middlewares/validate";
import {
  generatePostSchema,
  suggestHashtagsSchema,
  recommendMediaSchema,
  improveContentSchema,
  relatedPostIdeasSchema,
} from "../validators/ai.validator";

const router = Router();

router.post("/generate-post", validate(generatePostSchema), generatePost);
router.post(
  "/suggest-hashtags",
  validate(suggestHashtagsSchema),
  suggestHashtags,
);
router.post("/recommend-media", validate(recommendMediaSchema), recommendMedia);
router.post("/improve-content", validate(improveContentSchema), improveContent);

router.post(
  "/related-post-ideas",
  validate(relatedPostIdeasSchema),
  relatedPostIdeas,
);

export default router;
