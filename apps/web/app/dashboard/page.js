"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_BASE;

export default function Dashboard() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    (async () => {
      setMsg("Cargando usuarios...");
      const r = await fetch(`${API}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data?.ok) return setMsg(data?.error || "No se pudieron cargar usuarios");
      setUsers(data.users || []);
      setMsg("");
    })();
  }, [router]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-zinc-400">Usuarios registrados</p>
        </div>
        <button onClick={logout} className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm hover:bg-zinc-800">
          Salir
        </button>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-4">
        <p className="text-sm text-zinc-400">{msg}</p>

        <div className="overflow-auto">
          <table className="mt-2 w-full text-sm">
            <thead className="text-zinc-400">
              <tr className="border-b border-zinc-800">
                <th className="py-2 text-left">ID</th>
                <th className="py-2 text-left">Email</th>
                <th className="py-2 text-left">Role</th>
                <th className="py-2 text-left">CreatedAt</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-zinc-800/60">
                  <td className="py-2">{u.id}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2">{u.role}</td>
                  <td className="py-2">{String(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
