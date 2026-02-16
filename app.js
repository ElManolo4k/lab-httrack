function saludar() {
  alert("Hola desde el frontend 👋\nLaboratorio listo para análisis ético.");
}

(function ponerFecha() {
  const el = document.getElementById("fecha");
  if (!el) return;

  el.textContent = new Date().toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "2-digit"
  });
})();

/* ===========================================
   Tabla de comandos 
   =========================================== */

const comandosLab = [
  {cat:"IP/Interfaces", cmd:"ip a", prop:"Ver IP e interfaces", capa:"L3", riesgo:"Bajo",  blue:"Inventario de red interna", ex:"ip a"},
  {cat:"IP/Interfaces", cmd:"ip r", prop:"Ver tabla de rutas", capa:"L3", riesgo:"Bajo",  blue:"Validar gateway y segmentación", ex:"ip r"},

  {cat:"Conectividad", cmd:"ping", prop:"Probar latencia/alcance", capa:"L3", riesgo:"Bajo", blue:"Diagnóstico de disponibilidad", ex:"ping -c 4 8.8.8.8"},
  {cat:"Conectividad", cmd:"traceroute", prop:"Ver saltos de red", capa:"L3", riesgo:"Bajo", blue:"Detectar cuellos de botella", ex:"traceroute example.com"},

  {cat:"DNS", cmd:"dig", prop:"Consulta DNS detallada", capa:"L7", riesgo:"Bajo", blue:"Verificar registros públicos", ex:"dig example.com ANY"},
  {cat:"DNS", cmd:"nslookup", prop:"Resolver dominio", capa:"L7", riesgo:"Bajo", blue:"Validar resolución DNS", ex:"nslookup example.com"},

  {cat:"Puertos", cmd:"ss -tulpn", prop:"Ver puertos en escucha", capa:"L4", riesgo:"Bajo", blue:"Auditoría interna de servicios", ex:"ss -tulpn"},
  {cat:"Puertos", cmd:"nmap -sn", prop:"Descubrir hosts activos (autorizado)", capa:"L3", riesgo:"Medio", blue:"Inventario de dispositivos autorizados", ex:"nmap -sn 192.168.1.0/24"},
  {cat:"Puertos", cmd:"nmap -sV", prop:"Detectar servicios/versiones (autorizado)", capa:"L4", riesgo:"Medio", blue:"Gestión de vulnerabilidades", ex:"nmap -sV 192.168.1.10"},

  {cat:"Inspección", cmd:"tcpdump", prop:"Captura de tráfico (diagnóstico)", capa:"L2–L4", riesgo:"Alto", blue:"Análisis de incidentes", ex:"sudo tcpdump -i eth0 -n"},
  {cat:"Inspección", cmd:"wireshark", prop:"Análisis visual de paquetes", capa:"L2–L7", riesgo:"Medio", blue:"Forense de red", ex:"wireshark"},

  {cat:"Web", cmd:"curl -I", prop:"Ver headers HTTP", capa:"L7", riesgo:"Bajo", blue:"Verificar políticas y seguridad", ex:"curl -I https://example.com"},
  {cat:"Web", cmd:"httrack", prop:"Clonar FE público (HTML/CSS/JS/medios)", capa:"L7", riesgo:"Medio", blue:"Evaluar exposición de recursos", ex:"httrack \"https://tu-lab.example\" -O ./clon-fe"},
  {cat:"Web", cmd:"wget", prop:"Descarga controlada", capa:"L7", riesgo:"Bajo", blue:"Pruebas de disponibilidad", ex:"wget https://example.com/file.zip"}
];

/* =========================
   Utilidades
   ========================= */

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}

function badgeRiesgo(riesgo){
  if(riesgo === "Bajo") return "success";
  if(riesgo === "Medio") return "warning";
  if(riesgo === "Alto") return "danger";
  return "secondary";
}

/* =========================
   Render + Filtros
   ========================= */

function renderCategorias() {
  const select = document.getElementById("cmdCategory");
  if (!select) return;

  const cats = Array.from(new Set(comandosLab.map(x => x.cat))).sort();

  // limpiar dejando ALL
  select.querySelectorAll("option:not([value='ALL'])").forEach(o => o.remove());

  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  }
}

function filtrarComandos() {
  const tb = document.getElementById("cmdTableBody");
  const filter = document.getElementById("cmdFilter");
  const catSel = document.getElementById("cmdCategory");
  if (!tb) return;

  const q = (filter?.value || "").trim().toLowerCase();
  const cat = (catSel?.value || "ALL");

  const rows = comandosLab
    .filter(x => (cat === "ALL" ? true : x.cat === cat))
    .filter(x => {
      if (!q) return true;
      const blob = `${x.cat} ${x.cmd} ${x.prop} ${x.capa} ${x.riesgo} ${x.blue} ${x.ex}`.toLowerCase();
      return blob.includes(q);
    })
    .map(x => `
      <tr>
        <td><span class="badge bg-light text-dark border">${escapeHtml(x.cat)}</span></td>
        <td><code>${escapeHtml(x.cmd)}</code></td>
        <td>${escapeHtml(x.prop)}</td>
        <td><span class="badge bg-secondary">${escapeHtml(x.capa)}</span></td>
        <td><span class="badge bg-${badgeRiesgo(x.riesgo)}">${escapeHtml(x.riesgo)}</span></td>
        <td class="small">${escapeHtml(x.blue)}</td>
        <td><code>${escapeHtml(x.ex)}</code></td>
      </tr>
    `)
    .join("");

  tb.innerHTML = rows || `<tr><td colspan="7" class="text-center small-muted">Sin resultados con ese filtro.</td></tr>`;
}

function copiarListaTexto() {
  const texto = comandosLab
    .map(x => `• [${x.cat}] ${x.cmd} — ${x.prop} | Capa: ${x.capa} | Riesgo: ${x.riesgo} | Blue Team: ${x.blue} | Ej: ${x.ex}`)
    .join("\n");

  navigator.clipboard.writeText(texto)
    .then(() => alert("✅ Lista copiada al portapapeles"))
    .catch(() => alert("⚠️ No se pudo copiar. Revisa permisos del navegador."));
}

/* =========================
   Init
   ========================= */

document.addEventListener("DOMContentLoaded", () => {
  renderCategorias();
  filtrarComandos();

  const filter = document.getElementById("cmdFilter");
  const catSel = document.getElementById("cmdCategory");
  const btnCopy = document.getElementById("btnCopiarLista");

  filter?.addEventListener("input", filtrarComandos);
  catSel?.addEventListener("change", filtrarComandos);
  btnCopy?.addEventListener("click", copiarListaTexto);

  // Al abrir el modal, recalcula por si cambió el filtro
  const modal = document.getElementById("modalComandos");
  modal?.addEventListener("shown.bs.modal", filtrarComandos);
});
