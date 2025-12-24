const API = "http://127.0.0.1:4000";

const out = document.getElementById("out");
const email = document.getElementById("email");
const password = document.getElementById("password");

document.getElementById("btnLogin").onclick = async () => {
  out.textContent = "Procesando login...";
  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.value.trim(), password: password.value }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    out.textContent = JSON.stringify(data, null, 2);
    return;
  }

  localStorage.setItem("rnavav_token", data.token);
  localStorage.setItem("rnavav_user", JSON.stringify(data.user));
  location.href = "/dashboard.html";
};

document.getElementById("btnGoRegister").onclick = async () => {
  out.textContent = "Creando usuario (register)...";
  const res = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.value.trim(), password: password.value }),
  });

  const data = await res.json().catch(() => ({}));
  out.textContent = JSON.stringify(data, null, 2);
};
