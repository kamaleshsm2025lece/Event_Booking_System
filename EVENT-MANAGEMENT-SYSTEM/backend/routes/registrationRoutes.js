import { Router } from "express";
import {
  createRegistration, deleteRegistration, getRegistrations, updateRegistration
} from "../controllers/registrationController.js";

const router = Router();
router.get("/", getRegistrations);
router.post("/", createRegistration);
router.patch("/:id", updateRegistration);
router.delete("/:id", deleteRegistration);

export default router;
