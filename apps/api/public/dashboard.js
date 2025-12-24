const API = "http://127.0.0.1:4000";
const token = localStorage.getItem("rnavav_token");
const user = JSON.parse(localStorage.getItem("rnavav_user") || "null");

if (!token) location.href = "/login.html";

document.getElementById("me").textContent = user
  ? `Sesión: ${user.email} — role: ${user.role}`
  : "Sesión activa";

document.getElementById("btnLogout").onclick = () => {
  localStorage.removeItem("rnavav_token");
  localStorage.removeItem("rnavav_user");
  location.href = "/login.html";
};

document.getElementById("btnRefresh").onclick = () => loadUsers();

document.getElementById("btnCreate").onclick = async () => {
  const out = document.getElementById("out");
  out.textContent = "Creando usuario...";

  const email = document.getElementById("newEmail").value.trim();
  const password = document.getElementById("newPass").value;
  const role = document.getElementById("newRole").value;

  const res = await fetch(`${API}/api/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ email, password, role }),
  });

  const data = await res.json().catch(() => ({}));
  out.textContent = JSON.stringify(data, null, 2);

  if (res.ok) loadUsers();
};

async function loadUsers() {
  const tbody = document.getElementById("users");
  tbody.innerHTML = `<tr><td colspan="5">Cargando...</td></tr>`;

  const res = await fetch(`${API}/api/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    tbody.innerHTML = `<tr><td colspan="5">${(data && data.error) || "Error"}</td></tr>`;
    return;
  }

  tbody.innerHTML = data.users
    .map((u) => {
      const badge = u.role === "admin"
        ? `<span class="badge admin">admin</span>`
        : `<span class="badge user">user</span>`;

      return `
        <tr>
          <td>${u.id}</td>
          <td>${u.email}</td>
          <td>${badge}</td>
          <td>${new Date(u.createdAt).toLocaleString()}</td>
          <td class="row">
            <button class="secondary" onclick="setRole(${u.id}, '${u.role === "admin" ? "user" : "admin"}')">
              Cambiar a ${u.role === "admin" ? "user" : "admin"}
            </button>
            <button onclick="delUser(${u.id})">Eliminar</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

window.setRole = async (id, role) => {
  const res = await fetch(`${API}/api/users/${id}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ role }),
  });

  const data = await res.json().catch(() => ({}));
  document.getElementById("out").textContent = JSON.stringify(data, null, 2);
  if (res.ok) loadUsers();
};

window.delUser = async (id) => {
  if (!confirm("¿Eliminar usuario?")) return;

  const res = await fetch(`${API}/api/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json().catch(() => ({}));
  document.getElementById("out").textContent = JSON.stringify(data, null, 2);
  if (res.ok) loadUsers();
};

loadUsers();
