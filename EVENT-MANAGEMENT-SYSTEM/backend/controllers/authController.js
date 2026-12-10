import { createToken, safeEqual } from "../auth/token.js";

export function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const adminEmail = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!adminEmail || !adminPassword || !process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in backend/.env." });
  }
  if (!safeEqual(email, adminEmail) || !safeEqual(password, adminPassword)) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  const user = { email: adminEmail, name: "Administrator", role: "admin" };
  res.json({ token: createToken(user, process.env.JWT_SECRET), user });
}

export function currentUser(req, res) {
  res.json({ user: { email: req.user.email, name: req.user.name, role: req.user.role } });
}
