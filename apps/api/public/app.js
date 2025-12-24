// RNAVAV - Panel Maestro (Front)
// CRUD completo contra la API

const API = "http://localhost:4000/api/modules";

const tbody = document.getElementById("tbody");
const statusEl = document.getElementById("status");
const btnReload = document.getElementById("btnReload");
const formCreate = document.getElementById("formCreate");

const titleEl = document.getElementById("title");
const descEl = document.getElementById("description");

// Modal edición
const modal = document.getElementById("modal");
const editTitle = document.getElementById("editTitle");
const editDescription = document.getElementById("editDescription");
const btnCancel = document.getElementById("btnCancel");
const btnSave = document.getElementById("btnSave");

let editingId = null;

function fmtDate(iso){
  if(!iso) return "-";
  try{
    const d = new Date(iso);
    return d.toLocaleString();
  }catch{
    return iso;
  }
}

function setStatus(msg){
  statusEl.textContent = msg;
}

function renderRows(items){
  if(!Array.isArray(items) || items.length === 0){
    tbody.innerHTML = `<tr><td colspan="5" class="muted">No hay módulos registrados todavía.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map(m => `
    <tr>
      <td>${m.id ?? "-"}</td>
      <td><strong>${escapeHtml(m.title ?? "-")}</strong></td>
      <td>${escapeHtml(m.description ?? "")}</td>
      <td>${fmtDate(m.createdAt)}</td>
      <td>
        <div class="rowBtns">
          <button class="btn btnSmall" data-edit="${m.id}">Editar</button>
          <button class="btn btnSmall btnDanger" data-del="${m.id}">Eliminar</button>
        </div>
      </td>
    </tr>
  `).join("");

  // Bind botones
  tbody.querySelectorAll("[data-edit]").forEach(btn=>{
    btn.addEventListener("click", ()=> openEdit(btn.dataset.edit, items));
  });
  tbody.querySelectorAll("[data-del]").forEach(btn=>{
    btn.addEventListener("click", ()=> delModule(btn.dataset.del));
  });
}

function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

async function loadModules(){
  setStatus("Cargando módulos...");
  try{
    const res = await fetch(API, { cache: "no-store" });
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderRows(data);
    setStatus(`Listo: ${Array.isArray(data) ? data.length : 0} módulo(s).`);
  }catch(err){
    setStatus("ERROR cargando módulos. Revisa que la API esté corriendo (npm run dev).");
    tbody.innerHTML = `<tr><td colspan="5" class="muted">Error: ${escapeHtml(err.message)}</td></tr>`;
  }
}

async function createModule(title, description){
  setStatus("Guardando módulo...");
  const payload = { title, description };

  const res = await fetch(API, {
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify(payload)
  });

  if(!res.ok){
    const msg = await safeText(res);
    throw new Error(`No se pudo guardar (${res.status}). ${msg}`);
  }

  await loadModules();
  setStatus("Módulo guardado.");
}

async function delModule(id){
  const ok = confirm(`¿Eliminar módulo ID ${id}?`);
  if(!ok) return;

  setStatus("Eliminando...");
  const res = await fetch(`${API}/${id}`, { method:"DELETE" });
  if(!res.ok){
    const msg = await safeText(res);
    throw new Error(`No se pudo eliminar (${res.status}). ${msg}`);
  }
  await loadModules();
  setStatus("Eliminado.");
}

function openEdit(id, items){
  editingId = Number(id);
  const m = items.find(x => Number(x.id) === editingId);
  if(!m) return;

  editTitle.value = m.title ?? "";
  editDescription.value = m.description ?? "";

  modal.classList.remove("hidden");
}

function closeEdit(){
  editingId = null;
  modal.classList.add("hidden");
}

async function saveEdit(){
  if(editingId == null) return;

  setStatus("Guardando cambios...");
  const payload = {
    title: editTitle.value.trim(),
    description: editDescription.value.trim()
  };

  const res = await fetch(`${API}/${editingId}`, {
    method:"PUT",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify(payload)
  });

  if(!res.ok){
    const msg = await safeText(res);
    throw new Error(`No se pudo editar (${res.status}). ${msg}`);
  }

  closeEdit();
  await loadModules();
  setStatus("Actualizado.");
}

async function safeText(res){
  try{ return await res.text(); } catch{ return ""; }
}

// Eventos
btnReload.addEventListener("click", loadModules);

formCreate.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const title = titleEl.value.trim();
  const description = descEl.value.trim();

  if(!title){
    alert("Título requerido.");
    return;
  }

  try{
    await createModule(title, description);
    titleEl.value = "";
    descEl.value = "";
  }catch(err){
    alert(err.message);
    setStatus("Error guardando módulo.");
  }
});

btnCancel.addEventListener("click", closeEdit);
btnSave.addEventListener("click", async ()=>{
  try{
    await saveEdit();
  }catch(err){
    alert(err.message);
    setStatus("Error actualizando módulo.");
  }
});

// Carga inicial automática
loadModules();
