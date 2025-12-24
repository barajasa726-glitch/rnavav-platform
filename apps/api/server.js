import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import helmet from "helmet";
import morgan from "morgan";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "CHANGE_ME";

app.use(helmet());
app.use(morgan("dev"));
app.use(cors({ origin: ["http://localhost:3000"] }));
app.use(express.json());

const AuthSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ ok: false, error: "No token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

app.get("/health", (req, res) => {
  res.json({ ok: true, project: "RNAVAV", time: new Date().toISOString() });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const parsed = AuthSchema.safeParse(req.body || {});
    if (!parsed.success) return res.status(400).json({ ok: false, error: "Datos inválidos" });

    const { email, password } = parsed.data;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ ok: false, error: "Email ya existe" });

    const hash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hash, role: "admin" },
      select: { id: true, email: true, role: true, createdAt: true },
    });

    res.json({ ok: true, user });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const parsed = AuthSchema.safeParse(req.body || {});
    if (!parsed.success) return res.status(400).json({ ok: false, error: "Datos inválidos" });

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ ok: false, error: "Credenciales inválidas" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ ok: false, error: "Credenciales inválidas" });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: "7d",
    });

    // Hook para BOT (solo si está configurado)
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      try {
        const { notifyLogin } = await import("./services/telegram.js");
        notifyLogin({ email: user.email, role: user.role });
      } catch {}
    }

    res.json({
      ok: true,
      token,
      user: { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt },
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.get("/api/users", auth, async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: { id: true, email: true, role: true, createdAt: true },
  });
  res.json({ ok: true, users });
});

app.listen(PORT, () => {
  console.log(`🚀 RNAVAV API corriendo en http://localhost:${PORT}`);
});
