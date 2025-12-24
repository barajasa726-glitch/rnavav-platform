"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_BASE;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("adrian@rnavav.com");
  const [password, setPassword] = useState("RNAVAV#2025!");
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("Entrando...");

    const r = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data?.ok) return setMsg(data?.error || "Error de login");

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    router.push("/dashboard");
  }

  return (
    <div className="grid place-items-center">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Acceso</h1>
          <p className="text-sm text-zinc-400">Inicia sesión para entrar al dashboard.</p>
        </div>

        <form onSubmit={onSubmit} className="grid gap-3">
          <input className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:border-cyan-400"
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:border-cyan-400"
            value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
          <button className="mt-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-3 py-2 font-medium text-zinc-950">
            Entrar
          </button>
        </form>

        <p className="mt-3 text-sm text-zinc-400">{msg}</p>
      </div>
    </div>
  );
}
