
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import apiRouter from "./api/api.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "https://event-booking-system-seven-red.vercel.app",
  ...String(process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
];

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    if (isLocalOrigin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "EventHub API",
    status: "running",
    health: "GET /api/health",
    adminLogin: "POST /api/auth/login"
  });
});

app.use("/api", apiRouter);

app.use((req, res) =>
  res.status(404).json({ message: "API route not found" })
);

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(PORT, "0.0.0.0", () =>
    console.log(`EventHub API listening on port ${PORT}`)
  );
} catch (error) {
  console.error("Could not start server:", error.message);
  process.exit(1);
}
