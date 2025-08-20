
/* GruposTop - app.js (sin backend, usando localStorage) */
const ADMIN_PASSWORD = "admin123";
const CATEGORIES = [
  "Música","Juegos","Estudio","Programación","Negocios","Trading","Criptomonedas",
  "Marketing","Anime","Deportes","Cursos","Viajes","Arte","Noticias","Ofertas"
];

// Utilidades
const ls = {
  get(){ try{ return JSON.parse(localStorage.getItem("groups")||"[]"); }catch{ return [] } },
  set(data){ localStorage.setItem("groups", JSON.stringify(data)); }
};
const uid = ()=> Math.random().toString(36).slice(2,10);

function ensureSeed(){
  if(ls.get().length) return;
  const demo = [
    {id:uid(), name:"Músicos LATAM", platform:"Telegram", invite:"https://t.me/example1", category:"Música", lang:"Español", description:"Comunidad de músicos y productores.", contact:"@admin", status:"approved", featured:true, createdAt:Date.now()},
    {id:uid(), name:"Aprendiendo JS", platform:"Discord", invite:"https://discord.gg/example2", category:"Programación", lang:"Español", description:"Preguntas y retos diarios de JavaScript.", status:"approved", featured:false, createdAt:Date.now()},
    {id:uid(), name:"Ofertas Colombia", platform:"WhatsApp", invite:"https://chat.whatsapp.com/example3", category:"Ofertas", lang:"Español", description:"Chollos y cupones cada día.", status:"pending", featured:false, createdAt:Date.now()},
  ];
  ls.set(demo);
}

function renderChip(container, name, onClick){
  const el = document.createElement("button");
  el.className = "chip";
  el.textContent = name;
  el.addEventListener("click", ()=> onClick(name));
  container.appendChild(el);
}

function createGroupCard(g){
  const wrap = document.createElement("div");
  wrap.className = "card group";
  const badge = g.featured ? `<span class="badge">⭐ Destacado</span>` : "";
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;flex-direction:column;gap:6px">
        <div style="display:flex;gap:8px;align-items:center">
          <span class="platform">${g.platform}</span> ${badge}
        </div>
        <h3 style="margin:0">${g.name}</h3>
        <div class="meta">
          <span>📚 ${g.category}</span>
          ${g.lang ? `<span>🌐 ${g.lang}</span>`:""}
        </div>
      </div>
      <a class="btn small" href="${g.invite}" target="_blank" rel="nofollow noopener">Unirme</a>
    </div>
    ${g.description? `<p class="note" style="margin:0">${g.description}</p>`:""}
  `;
  return wrap;
}

function filterGroups({q="", category=null}){
  q = q.trim().toLowerCase();
  const all = ls.get().filter(g => g.status === "approved");
  return all.filter(g => {
    const text = `${g.name} ${g.category} ${g.platform} ${g.description||""}`.toLowerCase();
    const okQ = !q || text.includes(q);
    const okC = !category || g.category === category;
    return okQ && okC;
  });
}

function renderHome(){
  const qInput = document.getElementById("q");
  const btnBuscar = document.getElementById("btnBuscar");
  const results = document.getElementById("results");
  const resultsEmpty = document.getElementById("resultsEmpty");
  const resultsCount = document.getElementById("resultsCount");
  const catChips = document.getElementById("catChips");
  const featured = document.getElementById("featured");
  const featuredEmpty = document.getElementById("featuredEmpty");
  if(!qInput) return; // Not in index

  // Chips
  cat = null;
  catChips.innerHTML = "";
  CATEGORIES.forEach(c => renderChip(catChips, c, (name)=>{ cat = name; doSearch(); }));
  document.getElementById("limpiarFiltros").addEventListener("click", ()=>{ cat=null; doSearch(); });

  function doSearch(){
    const data = filterGroups({ q: qInput.value, category: cat });
    results.innerHTML = "";
    data.forEach(g => results.appendChild(createGroupCard(g)));
    resultsCount.textContent = data.length;
    resultsEmpty.style.display = data.length ? "none":"block";
  }

  btnBuscar.addEventListener("click", doSearch);
  qInput.addEventListener("keydown", e=>{ if(e.key==="Enter") doSearch(); });

  // Featured
  const feats = ls.get().filter(g=> g.status==="approved" && g.featured);
  featured.innerHTML = "";
  feats.forEach(g => featured.appendChild(createGroupCard(g)));
  featuredEmpty.style.display = feats.length ? "none":"block";

  // initial
  doSearch();
}

function renderRegister(){
  const form = document.getElementById("formGroup");
  const catSelect = document.getElementById("categorySelect");
  if(!form) return;
  // Fill categories
  CATEGORIES.forEach(c=>{
    const opt = document.createElement("option"); opt.value=c; opt.textContent=c; catSelect.appendChild(opt);
  });

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    // Validaciones básicas
    if(!/^https?:\/\//.test(data.invite)){ alert("El enlace debe comenzar con http o https"); return; }
    const item = {
      id: uid(),
      name: data.name.trim(),
      platform: data.platform,
      invite: data.invite.trim(),
      category: data.category,
      lang: data.lang?.trim()||"",
      description: data.description?.trim()?.slice(0,280)||"",
      contact: data.contact?.trim()||"",
      featured: false,
      featuredRequest: data.featuredRequest === "si",
      status: "pending",
      createdAt: Date.now()
    };
    const all = ls.get();
    all.unshift(item);
    ls.set(all);
    form.reset();
    document.getElementById("success").style.display = "block";
    window.scrollTo({top:0, behavior:"smooth"});
  });
}

function renderPanel(){
  const login = document.getElementById("login");
  const panel = document.getElementById("panel");
  const btnLogin = document.getElementById("btnLogin");
  const btnReset = document.getElementById("btnReset");
  const pwd = document.getElementById("pwd");
  const rows = document.getElementById("rows");
  const empty = document.getElementById("emptyPanel");

  if(!login) return;

  btnReset.addEventListener("click", ()=>{
    localStorage.removeItem("groups");
    ensureSeed();
    alert("Datos de demo restaurados.");
  });

  function guard(){
    login.style.display = "none";
    panel.style.display = "block";
    renderTab("pending");
  }
  btnLogin.addEventListener("click", ()=>{
    if(pwd.value === ADMIN_PASSWORD) guard();
    else alert("Contraseña incorrecta");
  });

  document.getElementById("tabPendientes").addEventListener("click", ()=> renderTab("pending"));
  document.getElementById("tabAprobados").addEventListener("click", ()=> renderTab("approved"));
  document.getElementById("tabRechazados").addEventListener("click", ()=> renderTab("rejected"));

  // Export/Import
  document.getElementById("btnExport").addEventListener("click", ()=>{
    const blob = new Blob([JSON.stringify(ls.get(), null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download="grupos.json"; a.click();
    URL.revokeObjectURL(url);
  });
  const importFile = document.getElementById("importFile");
  document.getElementById("btnImport").addEventListener("click", ()=> importFile.click());
  importFile.addEventListener("change", async (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const text = await file.text();
    try{
      const data = JSON.parse(text);
      if(Array.isArray(data)){
        ls.set(data);
        alert("Importado correctamente.");
        const active = document.querySelector(".btn.small.alt")?.id?.includes("Aprobados") ? "approved":"pending";
        renderTab(active);
      }else alert("Formato inválido");
    }catch(err){ alert("Error leyendo JSON"); }
  });

  function renderTab(state){
    // UI small: highlight current tab
    document.getElementById("tabPendientes").className = "btn " + (state==="pending"?"small":"alt small");
    document.getElementById("tabAprobados").className = "btn " + (state==="approved"?"small":"alt small");
    document.getElementById("tabRechazados").className = "btn " + (state==="rejected"?"small":"ghost small");

    const data = ls.get().filter(g=> g.status===state);
    rows.innerHTML = "";
    data.forEach(g=> rows.appendChild(renderRow(g, state)));
    empty.style.display = data.length? "none":"block";
  }

  function renderRow(g, state){
    const tr = document.createElement("tr");
    tr.className = "row";
    tr.innerHTML = `
      <td><b>${g.name}</b><div class="note">${g.invite}</div>${g.contact? `<div class="note">Contacto: ${g.contact}</div>`:""}</td>
      <td>${g.category}</td>
      <td>${g.platform}</td>
      <td><span class="status ${g.status}">${g.status}</span></td>
      <td>${g.featured? "⭐ Sí":"—"}</td>
      <td style="display:flex;gap:6px;flex-wrap:wrap">
        ${state!=="approved"? `<button class="btn small" data-act="approve">Aprobar</button>`:""}
        ${state!=="rejected"? `<button class="btn ghost small" data-act="reject">Rechazar</button>`:""}
        <button class="btn alt small" data-act="toggle-feature">${g.featured?"Quitar Destacado":"Marcar Destacado"}</button>
        <button class="btn ghost small" data-act="delete">Eliminar</button>
      </td>
    `;
    tr.querySelectorAll("button").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const act = btn.dataset.act;
        const all = ls.get();
        const idx = all.findIndex(x=> x.id===g.id);
        if(idx===-1) return;
        if(act==="approve") all[idx].status = "approved";
        if(act==="reject") all[idx].status = "rejected";
        if(act==="toggle-feature") all[idx].featured = !all[idx].featured;
        if(act==="delete") all.splice(idx,1);
        ls.set(all);
        renderTab(state);
      });
    });
    return tr;
  }
}

(function init(){
  ensureSeed();
  renderHome();
  renderRegister();
  renderPanel();
})();
