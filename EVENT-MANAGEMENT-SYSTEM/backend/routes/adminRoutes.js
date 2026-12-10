import { Router } from "express";
import {
  createResource, deleteResource, getNotifications, listResource,
  previewNotification, updateAssignmentStatus, updateResource
} from "../controllers/adminController.js";

const router = Router();
router.get("/notifications", getNotifications);
router.post("/notifications/preview", previewNotification);
router.patch("/assignments/:id/status", updateAssignmentStatus);
router.get("/:resource", listResource);
router.post("/:resource", createResource);
router.put("/:resource/:id", updateResource);
router.patch("/:resource/:id", updateResource);
router.delete("/:resource/:id", deleteResource);

export default router;
