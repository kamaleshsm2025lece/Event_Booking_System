import { verifyToken } from "../auth/token.js";

export default function authenticate(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ message: "Sign in to continue." });
  try {
    req.user = verifyToken(token, process.env.JWT_SECRET);
    if (req.user.role !== "admin") return res.status(403).json({ message: "Administrator access is required." });
    next();
  } catch {
    res.status(401).json({ message: "Your session expired. Please sign in again." });
  }
}
