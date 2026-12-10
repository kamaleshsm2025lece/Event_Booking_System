import { Router } from "express";
import { createReview, getCatalog } from "../controllers/catalogController.js";

const router = Router();
router.get("/", getCatalog);
router.post("/reviews", createReview);

export default router;
