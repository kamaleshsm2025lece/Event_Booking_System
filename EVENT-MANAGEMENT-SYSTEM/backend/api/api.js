import { Router } from "express";
import mongoose from "mongoose";
import eventRoutes from "../routes/eventRoutes.js";
import participantRoutes from "../routes/participantRoutes.js";
import authRoutes from "../routes/authRoutes.js";
import registrationRoutes from "../routes/registrationRoutes.js";
import taskRoutes from "../routes/taskRoutes.js";
import authenticate from "../middleware/authenticate.js";
import adminRoutes from "../routes/adminRoutes.js";
import catalogRoutes from "../routes/catalogRoutes.js";
import { createBooking, deleteBooking, demoPayment, getBookings, getPublicBooking, updateBooking } from "../controllers/bookingController.js";
import { validateDiscount } from "../controllers/adminController.js";

const apiRouter = Router();

apiRouter.get("/", (req, res) => {
  res.json({
    service: "EventHub API",
    status: "running",
    endpoints: {
      health: "GET /api/health",
      adminLogin: "POST /api/auth/login",
      publicCatalog: "GET /api/catalog",
      publicBooking: "POST /api/bookings",
      events: "/api/events",
      participants: "/api/participants",
      registrations: "/api/registrations",
      adminTasks: "/api/tasks"
    }
  });
});

apiRouter.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "Event Management System",
    status: "healthy",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

apiRouter.use("/auth", authRoutes);
apiRouter.use("/catalog", catalogRoutes);
apiRouter.post("/bookings", createBooking);
apiRouter.get("/bookings/:reference", getPublicBooking);
apiRouter.post("/bookings/:reference/demo-payment", demoPayment);
apiRouter.post("/discounts/validate", validateDiscount);
apiRouter.use(authenticate);
apiRouter.get("/bookings", getBookings);
apiRouter.patch("/bookings/:id", updateBooking);
apiRouter.delete("/bookings/:id", deleteBooking);
apiRouter.use("/admin", adminRoutes);
apiRouter.use("/events", eventRoutes);
apiRouter.use("/participants", participantRoutes);
apiRouter.use("/registrations", registrationRoutes);
apiRouter.use("/tasks", taskRoutes);

export default apiRouter;
