import { Router } from "express";
import {
  createPost,
  acceptGeneratedPost,
  getPosts,
  getPostById,
  updatePost,
  attachMedia,
  publishPost,
} from "../controllers/post.controller";
import { validate } from "../middlewares/validate";
import {
  createPostSchema,
  updatePostSchema,
  acceptGeneratedPostSchema,
  attachMediaSchema,
} from "../validators/post.validator";

const router = Router();

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", validate(createPostSchema), createPost);
router.post(
  "/accept-generated",
  validate(acceptGeneratedPostSchema),
  acceptGeneratedPost,
);
router.patch("/:id", validate(updatePostSchema), updatePost);
router.patch("/:id/media", validate(attachMediaSchema), attachMedia);
router.post("/:id/publish", publishPost);

export default router;
