import { Router } from "express";
import {
  getFiles,
  getFileById,
  uploadFile,
  updateFileStatus,
  getApprovedFiles,
  getAssetPickerFiles,
} from "../controllers/file.controller";
import { validate } from "../middlewares/validate";
import {
  uploadFileSchema,
  updateFileStatusSchema,
} from "../validators/file.validator";

const router = Router();

router.get("/", getFiles);
router.get("/approved", getApprovedFiles);
router.get("/asset-picker", getAssetPickerFiles);
router.get("/:id", getFileById);
router.post("/upload", validate(uploadFileSchema), uploadFile);
router.patch("/:id/status", validate(updateFileStatusSchema), updateFileStatus);

export default router;
