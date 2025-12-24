const router = require("express").Router();
const prisma = require("../prisma");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const bcrypt = require("bcryptjs");

// GET /api/users (admin)
router.get("/", auth, admin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    orderBy: { id: "asc" },
  });
  return res.json({ ok: true, count: users.length, users });
});

// POST /api/users (admin) create user
router.post("/", auth, admin, async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email already exists" });

  const hash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hash, role: role === "admin" ? "admin" : "user" },
    select: { id: true, email: true, role: true, createdAt: true },
  });
  return res.json({ ok: true, user });
});

// PATCH /api/users/:id/role (admin)
router.patch("/:id/role", auth, admin, async (req, res) => {
  const id = Number(req.params.id);
  const { role } = req.body;
  if (!id) return res.status(400).json({ error: "invalid id" });

  const newRole = role === "admin" ? "admin" : "user";
  const user = await prisma.user.update({
    where: { id },
    data: { role: newRole },
    select: { id: true, email: true, role: true },
  });
  return res.json({ ok: true, user });
});

// DELETE /api/users/:id (admin)
router.delete("/:id", auth, admin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "invalid id" });

  // Evitar que te borres a ti mismo (opcional pero recomendado)
  if (req.user.id === id) return res.status(400).json({ error: "cannot delete your own user" });

  await prisma.user.delete({ where: { id } });
  return res.json({ ok: true });
});

module.exports = router;
