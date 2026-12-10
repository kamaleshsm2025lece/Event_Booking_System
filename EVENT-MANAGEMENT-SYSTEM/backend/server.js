import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import apiRouter from "./api/api.js";

dotenv.config();

const app = express();
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "EventHub API",
    status: "running",
    health: "GET /api/health",
    adminLogin: "POST /api/auth/login",
    message: "Open the frontend at http://localhost:5173 to use the event management app."
  });
});

app.use("/api", apiRouter);

app.use((req, res) => res.status(404).json({ message: "API route not found" }));

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
} catch (error) {
  console.error("Could not start server:", error.message);
  process.exit(1);
}
