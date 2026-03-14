import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import type { UserRole } from "../models/user";
import { signToken, requireAuth } from "../lib/jwt";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["fan", "artist"]).default("fan")
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

// In-memory users store – replace with DB later
const users: any[] = [];

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const { name, email, password, role } = parsed.data;

  const existing = users.find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: "Email já registado" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: String(users.length + 1),
    name,
    email,
    passwordHash,
    role: role as UserRole,
    createdAt: new Date()
  };

  users.push(user);

  const token = signToken({ sub: user.id, role: user.role });

  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const { email, password } = parsed.data;

  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }

  const token = signToken({ sub: user.id, role: user.role });

  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

authRouter.get("/me", requireAuth, (req, res) => {
  const userId = req.user!.sub;
  const user = users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: "Utilizador não encontrado" });
  return res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});
