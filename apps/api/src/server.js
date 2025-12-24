require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

// API
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);

// Panel (frontend estático)
app.use(express.static(path.join(__dirname, "..", "public")));

// Health
app.get("/api/health", (req, res) => res.json({ ok: true, name: "RNAVAV API" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`RNAVAV API corriendo en http://127.0.0.1:${PORT}`));
