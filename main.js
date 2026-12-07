// Lista Membro - OJP | script.js
// Data disimpan di localStorage (5000 membru max). Export/Import pakai SheetJS (.xlsx).
const KEY = "lista-membro-ojp-v1";
let membros = JSON.parse(localStorage.getItem(KEY) || "[]");

const $ = (id) => document.getElementById(id);
const tbody = $("tbody"), empty = $("empty");

function save() { localStorage.setItem(KEY, JSON.stringify(membros)); }
function nextId() {
  const n = membros.reduce((m, x) => Math.max(m, parseInt(String(x.id).replace(/\D/g, "")) || 0), 0);
  return "OJP-" + String(n + 1).padStart(3, "0");
}
function filtered() {
  const q = $("q").value.trim().toLowerCase();
  return membros.filter((m) =>
    (!$("filterSexu").value || m.sexu === $("filterSexu").value) &&
    (!$("filterIdade").value || m.idade === $("filterIdade").value) &&
    (!$("filterPrezensa").value || (m.prezensa ? "Sim" : "Lae") === $("filterPrezensa").value) &&
    (!q || [m.id, m.naran, m.suku, m.telefone].join(" ").toLowerCase().includes(q))
  );
}
function render() {
  const list = filtered();
  $("statTotal").textContent = membros.length;
  $("statMane").textContent = membros.filter((m) => m.sexu === "Mane").length;
  $("statFeto").textContent = membros.filter((m) => m.sexu === "Feto").length;
  $("statPrezensa").textContent = membros.filter((m) => m.prezensa).length;
  const hero = $("heroTotal"); if (hero) hero.textContent = membros.length;
  const mane = membros.filter((m) => m.sexu === "Mane").length, feto = membros.filter((m) => m.sexu === "Feto").length, tot = Math.max(1, membros.length);
  const bm = $("heroBarMane"), bf = $("heroBarFeto");
  if (bm) bm.style.width = (mane / tot * 100) + "%";
  if (bf) bf.style.width = (feto / tot * 100) + "%";
  empty.style.display = list.length ? "none" : "block";
  tbody.innerHTML = list.map((m) => `<tr>
    <td><strong>${m.id}</strong></td><td>${escapeHtml(m.naran)}</td><td>${m.sexu}</td>
    <td>${m.idade}</td><td>${escapeHtml(m.telefone || "-")}</td><td>${escapeHtml(m.suku)}</td>
    <td><span class="badge ${m.prezensa ? "yes" : "no"}">${m.prezensa ? "Prezensa" : "Lae"}</span></td>
    <td><div class="row-actions">
      <button class="btn btn-toggle btn-sm" data-act="toggle" data-id="${m.id}">${m.prezensa ? "La Prezensa" : "Prezensa"}</button>
      <button class="btn btn-del btn-sm" data-act="del" data-id="${m.id}">Hapus</button>
    </div></td></tr>`).join("");
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

$("formMembro").addEventListener("submit", (e) => {
  e.preventDefault();
  if (membros.length >= 5000) return alert("Kapasidade 5000 membru to'o ona.");
  membros.unshift({ id: nextId(), naran: $("fNaran").value.trim(), sexu: $("fSexu").value, idade: $("fIdade").value, telefone: $("fTelefone").value.trim(), suku: $("fSuku").value.trim(), prezensa: $("fPrezensa").checked });
  save(); render(); e.target.reset();
});
tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const m = membros.find((x) => x.id === btn.dataset.id); if (!m) return;
  if (btn.dataset.act === "toggle") m.prezensa = !m.prezensa;
  if (btn.dataset.act === "del" && confirm(`Hapus ${m.naran} (${m.id})?`)) membros = membros.filter((x) => x.id !== m.id);
  save(); render();
});
["q", "filterSexu", "filterIdade", "filterPrezensa"].forEach((id) => $(id).addEventListener("input", render));
$("btnReset").addEventListener("click", () => { $("q").value = ""; ["filterSexu", "filterIdade", "filterPrezensa"].forEach((id) => $(id).value = ""); render(); });
$("btnPrint").addEventListener("click", () => window.print());

$("btnExport").addEventListener("click", () => {
  const rows = filtered().map((m) => ({ ID: m.id, Naran: m.naran, Sexu: m.sexu, Idade: m.idade, Telefone: m.telefone, Suku: m.suku, Prezensa: m.prezensa ? "Sim" : "Lae" }));
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ ID: "", Naran: "", Sexu: "", Idade: "", Telefone: "", Suku: "", Prezensa: "" }]);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Lista Membro");
  XLSX.writeFile(wb, "Lista-Membro-OJP.xlsx");
});
$("fileImport").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data); const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
  let added = 0;
  rows.forEach((r) => {
    const naran = String(r.Naran || r.naran || "").trim(); if (!naran) return;
    membros.push({ id: String(r.ID || r.id || nextId()), naran, sexu: r.Sexu || r.sexu || "Mane", idade: String(r.Idade || r.idade || "16-25"), telefone: String(r.Telefone || r.telefone || ""), suku: String(r.Suku || r.suku || ""), prezensa: String(r.Prezensa || "").toLowerCase() === "sim" });
    added++;
  });
  save(); render(); alert(`${added} membru importadu.`);
  e.target.value = "";
});
render();

// Nav active state
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav a').forEach(a=>{ if(a.getAttribute('href')===here) a.classList.add('active'); });
