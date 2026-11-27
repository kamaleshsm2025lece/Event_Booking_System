import { Router } from "express";
import {
  getParticipants, createParticipant, deleteParticipant
} from "../controllers/participantController.js";

const router = Router();
router.get("/", getParticipants);
router.post("/", createParticipant);
router.delete("/:id", deleteParticipant);

export default router;
