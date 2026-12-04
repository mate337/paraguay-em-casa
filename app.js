(async () => {
  const C = window.CONFIG;
  let CATS = window.CATEGORIAS || [], PRODS = window.PRODUTOS || [];
  const $ = (s) => document.querySelector(s);
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: C.moeda || "BRL" });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* ---------- produtos vindos da planilha do Google ---------- */
  function urlCsv(link) {
    const m = String(link).match(/\/spreadsheets\/d\/(e\/)?([\w-]+)/);
    if (!m || m[1] || /output=csv|format=csv|tqx=out:csv/.test(link)) return [link];
    const gid = (String(link).match(/[#&?]gid=(\d+)/) || [])[1];
    const base = `https://docs.google.com/spreadsheets/d/${m[2]}`, g = gid ? `&gid=${gid}` : "";
    return [`${base}/export?format=csv${g}`, `${base}/gviz/tq?tqx=out:csv${g}`];
  }
  function lerCsv(txt) {
    const linhas = []; let lin = [], campo = "", aspas = false;
    txt = txt.replace(/^\uFEFF/, "");
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (aspas) { if (c === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
      else if (c === '"') aspas = true;
      else if (c === ",") { lin.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && txt[i + 1] === "\n") i++; lin.push(campo); linhas.push(lin); lin = []; campo = ""; }
      else campo += c;
    }
    if (campo || lin.length) { lin.push(campo); linhas.push(lin); }
    return linhas;
  }
  function numero(v) {
    let s = String(v ?? "").replace(/[^\d,.-]/g, "");
    if (!s) return 0;
    const dec = Math.max(s.lastIndexOf(","), s.lastIndexOf("."));
    if (s.includes(",") && s.includes(".")) s = s.slice(0, dec).replace(/[.,]/g, "") + "." + s.slice(dec + 1); // 1.234,56 ou 1,234.56
    else if (s.includes(",")) s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");   // 189,90
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");                                         // 1.234
    return +s || 0;
  }
  function linkImagem(v) {
    v = String(v ?? "").trim();
    const d = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/);
    return d ? `https://drive.google.com/thumbnail?id=${d[1]}&sz=w800` : v;
  }
  const SIM = (v) => /^(s|sim|x|1|true|verdadeiro|yes)$/i.test(String(v ?? "").trim());
  const NAO = (v) => /^(n|nao|não|0|false|falso|no)$/i.test(String(v ?? "").trim());
  function montarCatalogo(linhas) {
    const i0 = linhas.findIndex((l) => l.some((c) => slug(c) === "nome"));
    if (i0 < 0) throw new Error("Planilha sem a coluna Nome");
    const cab = linhas[i0].map(slug);
    const col = (...nomes) => cab.findIndex((c) => nomes.includes(c));
    const ix = {
      nome: col("nome", "produto"), cat: col("categoria", "categorias"), preco: col("preco", "valor", "preco-brl"),
      antigo: col("preco-antigo", "preco-de", "de", "preco-anterior", "preco-anterior-brl"), marca: col("marca", "marcas", "detalhe"),
      desc: col("descricao"), img: col("imagem", "foto", "imagem-link", "link-da-foto", "imagens-urls", "imagens", "imagem-url"),
      dest: col("destaque"), ativo: col("mostrar", "ativo", "mostrar-no-site"), cod: col("codigo", "id", "id-produto"),
    };
    const g = (l, k) => (ix[k] >= 0 ? String(l[ix[k]] ?? "").trim() : "");
    const cats = [], prods = [], usados = {};
    for (const l of linhas.slice(i0 + 1)) {
      const nome = g(l, "nome");
      if (!nome || NAO(g(l, "ativo"))) continue;
      let catNomeTxt = g(l, "cat").split("|")[0].trim() || "Outros";
      if (catNomeTxt === catNomeTxt.toUpperCase()) catNomeTxt = catNomeTxt.charAt(0) + catNomeTxt.slice(1).toLowerCase(); // "PERFUMES ÁRABES" → "Perfumes árabes"
      const cid = slug(catNomeTxt) || "outros";
      if (!cats.some((c) => c.id === cid)) cats.push({ id: cid, nome: catNomeTxt });
      let id = slug(g(l, "cod") || nome).slice(0, 60) || "produto";
      usados[id] = (usados[id] || 0) + 1;
      if (usados[id] > 1) id += "-" + usados[id];
      const preco = numero(g(l, "preco")), antigo = numero(g(l, "antigo"));
      prods.push({
        id, nome, categoria: cid, preco, precoAntigo: antigo > preco ? antigo : undefined,
        descricao: g(l, "desc"), detalhe: g(l, "marca"), imagem: linkImagem(g(l, "img").split(/\s*[|\n]\s*|\s+(?=https?:)/)[0]), destaque: SIM(g(l, "dest")),
      });
    }
    if (ix.preco < 0) throw new Error("Planilha sem a coluna Preço");
    if (!prods.length) throw new Error("Planilha sem produtos");
    return { cats, prods };
  }
  // aba "Atalhos" (opcional) da mesma planilha: colunas Nome, Categoria, Imagem
  async function carregarAtalhos() {
    const m = String(C.planilhaProdutos).match(/\/spreadsheets\/d\/([\w-]+)/);
    if (!m || m[1] === "e") return;
    try {
      const r = await fetch(`https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv&sheet=Atalhos`, { cache: "no-store" });
      if (!r.ok) return;
      const linhas = lerCsv(await r.text());
      const i0 = linhas.findIndex((l) => l.some((c) => /^categorias?$/.test(slug(c))));
      if (i0 < 0) return;
      const cab = linhas[i0].map(slug);
      if (cab.some((c) => /^(preco|valor|preco-brl)$/.test(c))) return; // é a aba de produtos, não a de atalhos
      const ci = cab.findIndex((c) => /^categorias?$/.test(c)), ni = cab.findIndex((c) => /^(nome|titulo|texto)$/.test(c)), ii = cab.findIndex((c) => /^(imagem|foto)$/.test(c));
      const lista = [];
      for (const l of linhas.slice(i0 + 1)) {
        const cats = String(l[ci] ?? "").split(/[,;|]/).map((x) => x.trim()).filter(Boolean);
        if (!cats.length) continue;
        const nome = String((ni >= 0 && l[ni]) || cats[0]).trim();
        lista.push({ id: "atalho-" + (slug(nome) || lista.length), nome, categorias: cats, imagem: ii >= 0 ? linkImagem(l[ii]) : "" });
      }
      if (lista.length) ATALHOS_PLANILHA = lista;
    } catch (e) { console.warn("Aba Atalhos:", e); }
  }
  let ATALHOS_PLANILHA = null;
  async function carregarPlanilha() {
    if (!C.planilhaProdutos) return;
    $("#grid").innerHTML = `<p class="carregando">Carregando produtos…</p>`;
    for (const url of urlCsv(C.planilhaProdutos)) {
      try {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
        const r = await fetch(url, { signal: ctl.signal, cache: "no-store" }); clearTimeout(t);
        if (!r.ok) throw new Error("HTTP " + r.status);
        const txt = await r.text();
        if (/^\s*</.test(txt)) throw new Error("A planilha não está compartilhada");
        const { cats, prods } = montarCatalogo(lerCsv(txt));
        CATS = cats; PRODS = prods;
        await carregarAtalhos();
        return;
      } catch (e) { console.warn("Planilha de produtos:", url, e); }
    }
    console.warn("Usando os produtos de produtos.js (planilha indisponível)");
  }
  await carregarPlanilha();

  const catNome = (id) => (CATS.find((c) => c.id === id) || {}).nome || "";
  // atalhos aceitam o id ou o nome da categoria (ex.: "Perfumes árabes")
  const casaCat = (a, catId) => a.categorias.some((x) => x === catId || slug(x) === catId || slug(x) === slug(catNome(catId)));
  // atalhos: aba "Atalhos" da planilha, senão os de config.js; atalho sem produto fica escondido
  const ATALHOS = (ATALHOS_PLANILHA || C.atalhos || []).filter((a) => a && a.id && (a.categorias || []).length && PRODS.some((p) => casaCat(a, p.categoria)));
  const atalho = (id) => ATALHOS.find((a) => a.id === id && !(a.categorias.length === 1 && a.categorias[0] === id));
  const nomeFiltro = (id) => (atalho(id) || {}).nome || catNome(id);
  const prod = (id) => PRODS.find((p) => p.id === id);

  let filtro = "todos", termo = "", limite = 24;
  const PASSO = 24;
  let carrinho = {};
  try { carrinho = JSON.parse(localStorage.getItem("pec_carrinho") || "{}"); } catch (e) {}
  for (const id in carrinho) if (!prod(id)) delete carrinho[id];

  const salvar = () => { try { localStorage.setItem("pec_carrinho", JSON.stringify(carrinho)); } catch (e) {} };

  function imagem(p, classe = "") {
    if (p.imagem) return `<img class="foto" src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy" referrerpolicy="no-referrer">`;
    const n = (CATS.findIndex((c) => c.id === p.categoria) % 4) + 1;
    return `<div class="ph-wrap c${n} ${classe}"><img class="ph" src="assets/ampola.svg" alt=""></div>`;
  }

  /* ---------- catálogo ---------- */
  function renderChips() {
    const itens = [{ id: "todos", nome: "Todos" }, { id: "destaques", nome: "Destaques" }, ...CATS];
    $("#chips").innerHTML = itens.map((c) => `<button class="chip ${c.id === filtro ? "ativo" : ""}" data-cat="${c.id}">${esc(c.nome)}</button>`).join("");
  }

  function renderGrid() {
    const t = termo.trim().toLowerCase();
    const lista = PRODS.filter((p) =>
      (filtro === "todos" || (filtro === "destaques" ? p.destaque : p.categoria === filtro || (atalho(filtro) && casaCat(atalho(filtro), p.categoria)))) &&
      (!t || (p.nome + " " + p.descricao + " " + (p.detalhe || "") + " " + catNome(p.categoria)).toLowerCase().includes(t))
    );
    $("#tituloLista").textContent = t ? `Resultados para “${termo}”` : filtro === "todos" ? "Todos os produtos" : filtro === "destaques" ? "Destaques" : nomeFiltro(filtro);
    $("#vazio").hidden = lista.length > 0;
    $("#btnMais").hidden = lista.length <= limite;
    $("#btnMais").textContent = `Ver mais produtos (${lista.length - limite} restantes)`;
    $("#grid").innerHTML = lista.slice(0, limite).map((p) => {
      const q = carrinho[p.id] || 0;
      return `<article class="card">
        <button class="card-img" data-ver="${p.id}" aria-label="Ver ${esc(p.nome)}">${imagem(p)}${p.precoAntigo ? `<span class="selo">-${Math.round((1 - p.preco / p.precoAntigo) * 100)}%</span>` : ""}</button>
        <div class="card-body">
          <span class="card-cat">${esc(catNome(p.categoria))}</span>
          <h3 class="card-nome">${esc(p.nome)}</h3>
          <span class="card-det">${esc(p.detalhe || "")}</span>
          <div class="precos"><span class="preco">${brl(p.preco)}</span>${p.precoAntigo ? `<span class="preco-antigo">${brl(p.precoAntigo)}</span>` : ""}</div>
        </div>
        <button class="btn-add ${q ? "no-carrinho" : ""}" data-add="${p.id}">${q ? `No carrinho (${q}) +` : "Adicionar"}</button>
      </article>`;
    }).join("");
  }

  function filtrar(id) {
    filtro = id; termo = ""; limite = PASSO;
    const b = $("#busca"); if (b) b.value = "";
    renderChips(); renderGrid();
    $("#catalogo").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- atalhos de categorias ---------- */
  function renderAtalhos() {
    const box = $("#atalhos");
    if (!ATALHOS.length) { box.closest(".atalhos").hidden = true; return; }
    box.innerHTML = ATALHOS.map((a) => {
      const ps = PRODS.filter((p) => casaCat(a, p.categoria));
      const img = a.imagem || (ps.find((p) => p.imagem) || {}).imagem;
      return `<button class="atalho" data-atalho="${esc(a.id)}">
        <span class="atalho-img">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ""}</span>
        <span class="atalho-txt"><b>${esc(a.nome)}</b><small>${ps.length} produtos</small></span>
        <i aria-hidden="true">↗</i>
      </button>`;
    }).join("");
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-atalho]"); if (b) filtrar(b.dataset.atalho); });
  }

  /* ---------- banners (carrossel) ---------- */
  const EXTS = ["jpg", "webp", "png", "jpeg"];
  const existe = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; });
  async function acha(base) {
    for (const ext of EXTS) { const r = await existe(`assets/banners/${base}.${ext}`); if (r) return r; }
    return null;
  }
  async function iniciarBanners() {
    const slides = [];
    for (let n = 1; n <= 10; n++) {
      const [d, m] = await Promise.all([acha(`banner${n}`), acha(`banner${n}-mobile`)]);
      if (!d && !m) break;
      slides.push({ n, desktop: d || m, mobile: m || d, temMobile: !!m, temDesktop: !!d });
    }
    if (!slides.length) { $("#hero").hidden = false; return; }

    const sec = $("#banners"), track = $("#bannersTrack"), dots = $("#bannersDots");
    const links = C.bannerLinks || {};
    sec.classList.toggle("sem-mobile", slides.some((s) => !s.temMobile));
    sec.classList.toggle("sem-desktop", slides.some((s) => !s.temDesktop));
    track.innerHTML = slides.map((s, i) => {
      const l = links[s.n] || "";
      const ext = /^https?:\/\//.test(l);
      const attrs = !l ? "" : ext ? `href="${esc(l)}" target="_blank" rel="noopener"` : `href="#catalogo" data-filtro="${esc(l)}"`;
      const tag = l ? "a" : "div";
      return `<${tag} class="banner" ${attrs} role="group" aria-roledescription="slide" aria-label="${i + 1} de ${slides.length}">
        <picture><source media="(max-width: 719px)" srcset="${esc(s.mobile)}"><img src="${esc(s.desktop)}" alt="Promoção ${i + 1}" ${i ? 'loading="lazy"' : ""} draggable="false"></picture>
      </${tag}>`;
    }).join("");
    dots.innerHTML = slides.length > 1 ? slides.map((_, i) => `<button data-i="${i}" aria-label="Ir para o banner ${i + 1}"></button>`).join("") : "";
    sec.classList.toggle("unico", slides.length < 2);
    sec.hidden = false;

    let atual = 0, timer;
    const tempo = Math.max(2, +C.bannerTempo || 5) * 1000;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ir = (i) => { atual = (i + slides.length) % slides.length; track.scrollTo({ left: atual * track.clientWidth, behavior: reduz ? "auto" : "smooth" }); marca(); };
    const marca = () => dots.querySelectorAll("button").forEach((b, i) => b.classList.toggle("ativo", i === atual));
    const parar = () => clearInterval(timer);
    const tocar = () => { parar(); if (slides.length > 1 && !reduz) timer = setInterval(() => ir(atual + 1), tempo); };
    let rolT;
    track.addEventListener("scroll", () => { clearTimeout(rolT); rolT = setTimeout(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== atual) { atual = i; marca(); } }, 80); }, { passive: true });
    dots.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { ir(+b.dataset.i); tocar(); } });
    $("#bannerAnt").onclick = () => { ir(atual - 1); tocar(); };
    $("#bannerProx").onclick = () => { ir(atual + 1); tocar(); };
    track.addEventListener("click", (e) => { const a = e.target.closest("[data-filtro]"); if (a) { e.preventDefault(); filtrar(a.dataset.filtro); } });
    sec.addEventListener("mouseenter", parar); sec.addEventListener("mouseleave", tocar);
    sec.addEventListener("touchstart", parar, { passive: true }); sec.addEventListener("touchend", tocar, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? parar() : tocar()));
    window.addEventListener("resize", () => track.scrollTo({ left: atual * track.clientWidth }));
    marca(); tocar();
  }

  /* ---------- carrinho ---------- */
  const itens = () => Object.entries(carrinho).map(([id, q]) => ({ p: prod(id), q }));
  const total = () => itens().reduce((s, i) => s + i.p.preco * i.q, 0);
  const qtdTotal = () => itens().reduce((s, i) => s + i.q, 0);

  function add(id, n = 1) {
    carrinho[id] = Math.max(0, (carrinho[id] || 0) + n);
    if (!carrinho[id]) delete carrinho[id];
    salvar(); atualizar();
  }

  function atualizar() {
    const q = qtdTotal();
    $("#cartCount").textContent = q;
    $("#stickyQtd").textContent = q;
    $("#stickyTotal").textContent = brl(total());
    $("#stickyCart").hidden = q === 0 || $("#drawer").classList.contains("aberto");
    $("#cartTotal").textContent = brl(total());
    $("#cartVazio").hidden = q > 0;
    if (passo === "carrinho") $("#btnAvancar").disabled = q === 0;
    $("#cartList").innerHTML = itens().map(({ p, q }) => `<li class="cart-item">
      <div class="cart-thumb">${imagem(p)}</div>
      <div><h4>${esc(p.nome)}</h4><div class="sub">${brl(p.preco)} · ${esc(p.detalhe || "")}</div></div>
      <div class="dir">
        <div class="qtd"><button data-menos="${p.id}" aria-label="Diminuir">−</button><span>${q}</span><button data-mais="${p.id}" aria-label="Aumentar">+</button></div>
        <button class="remover" data-rem="${p.id}">Remover</button>
      </div></li>`).join("");
    renderGrid();
  }

  function bump() { const b = $("#btnCarrinho"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800); }

  /* ---------- modal produto ---------- */
  const modal = $("#modalProduto");
  function abrirProduto(id) {
    const p = prod(id); let q = 1;
    modal.innerHTML = `<button class="close" data-fechar>Fechar ✕</button>
      <div class="card-img">${imagem(p)}</div>
      <div class="sheet-body">
        <span class="card-cat">${esc(catNome(p.categoria))}</span>
        <h3>${esc(p.nome)}</h3>
        <p>${esc(p.detalhe || "")}</p>
        <p>${esc(p.descricao || "")}</p>
        <div class="precos"><span class="preco">${brl(p.preco)}</span>${p.precoAntigo ? `<span class="preco-antigo">${brl(p.precoAntigo)}</span>` : ""}</div>
        <div class="qtd-row">
          <div class="qtd"><button data-q="-1">−</button><span id="mq">1</span><button data-q="1">+</button></div>
          <button class="btn-primary" style="flex:1" data-confirmar>Adicionar ao carrinho</button>
        </div>
      </div>`;
    modal.onclick = (e) => {
      if (e.target === modal || e.target.closest("[data-fechar]")) return modal.close();
      const d = e.target.closest("[data-q]");
      if (d) { q = Math.max(1, q + +d.dataset.q); modal.querySelector("#mq").textContent = q; }
      if (e.target.closest("[data-confirmar]")) { add(p.id, q); bump(); toast("Adicionado ao carrinho"); modal.close(); }
    };
    modal.showModal();
  }

  /* ---------- drawer / checkout ---------- */
  let passo = "carrinho";
  function abrirDrawer() { setPasso("carrinho"); $("#drawer").classList.add("aberto"); $("#drawer").setAttribute("aria-hidden", "false"); $("#overlay").hidden = false; document.body.style.overflow = "hidden"; atualizar(); }
  function fecharDrawer() { $("#drawer").classList.remove("aberto"); $("#drawer").setAttribute("aria-hidden", "true"); $("#overlay").hidden = true; document.body.style.overflow = ""; atualizar(); }
  function setPasso(s) {
    passo = s;
    const co = s === "checkout";
    $("#passoCarrinho").hidden = co;
    $("#passoCheckout").hidden = !co;
    $("#btnVoltar").hidden = !co;
    $("#drawerTitulo").textContent = co ? "Seus dados" : "Seu carrinho";
    const b = $("#btnAvancar");
    b.textContent = co ? "Enviar pedido no WhatsApp ↗" : "Finalizar pedido ↗";
    b.classList.toggle("wa", co);
    b.disabled = !co && qtdTotal() === 0;
    $("#formErro").hidden = true;
  }

  function mascaraTel(v) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function idPedido() {
    const d = new Date(), z = (n) => String(n).padStart(2, "0");
    return `PY${String(d.getFullYear()).slice(2)}${z(d.getMonth() + 1)}${z(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  async function enviar() {
    const f = $("#passoCheckout");
    const dados = Object.fromEntries(new FormData(f));
    let ok = true;
    for (const n of ["nome", "telefone", "cidade"]) {
      const inp = f.elements[n];
      const val = (dados[n] || "").trim();
      const bad = !val || (n === "telefone" && val.replace(/\D/g, "").length < 10);
      inp.classList.toggle("invalido", bad);
      if (bad) ok = false;
    }
    if (!ok) { $("#formErro").textContent = "Preencha nome, telefone (com DDD) e cidade."; $("#formErro").hidden = false; return; }

    const pedido = {
      id: idPedido(),
      data: new Date().toISOString(),
      nome: dados.nome.trim(), telefone: dados.telefone.trim(), cidade: dados.cidade.trim(), obs: (dados.obs || "").trim(),
      itens: itens().map(({ p, q }) => ({ id: p.id, nome: p.nome, qtd: q, preco: p.preco, subtotal: +(p.preco * q).toFixed(2) })),
      total: +total().toFixed(2),
    };

    const btn = $("#btnAvancar"); btn.disabled = true; btn.textContent = "Registrando pedido…";

    // 1) salva na planilha (não bloqueia o cliente se falhar)
    if (C.sheetsUrl) {
      try {
        await Promise.race([
          fetch(C.sheetsUrl, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(pedido) }),
          new Promise((r) => setTimeout(r, 3000)),
        ]);
      } catch (e) { console.warn("Falha ao salvar na planilha", e); }
    }

    // 2) abre o WhatsApp com a mensagem
    const linhas = [
      `*Novo pedido — Paraguay em Casa*`,
      `Pedido: ${pedido.id}`,
      ``,
      ...pedido.itens.map((i) => `• ${i.qtd}x ${i.nome} — ${brl(i.subtotal)}`),
      ``,
      `*Total estimado: ${brl(pedido.total)}*`,
      ``,
      `Nome: ${pedido.nome}`,
      `Telefone: ${pedido.telefone}`,
      `Cidade: ${pedido.cidade}`,
      pedido.obs ? `Obs.: ${pedido.obs}` : "",
    ].filter((l, i, a) => !(l === "" && a[i - 1] === ""));
    const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(linhas.join("\n").trim())}`;

    carrinho = {}; salvar();
    f.reset();
    setPasso("carrinho"); fecharDrawer();
    toast("Pedido registrado! Abrindo WhatsApp…");
    window.location.href = url;
  }

  /* ---------- eventos ---------- */
  $("#chips").addEventListener("click", (e) => { const c = e.target.closest("[data-cat]"); if (!c) return; filtro = c.dataset.cat; limite = PASSO; renderChips(); renderGrid(); });
  $("#btnMais").onclick = () => { limite += PASSO; renderGrid(); };
  $("#grid").addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"); if (a) { add(a.dataset.add); bump(); toast("Adicionado ao carrinho"); return; }
    const v = e.target.closest("[data-ver]"); if (v) abrirProduto(v.dataset.ver);
  });
  $("#cartList").addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.mais) add(t.dataset.mais, 1);
    if (t.dataset.menos) add(t.dataset.menos, -1);
    if (t.dataset.rem) add(t.dataset.rem, -Infinity);
  });
  $("#btnCarrinho").onclick = abrirDrawer;
  $("#stickyCart").onclick = abrirDrawer;
  $("#fecharDrawer").onclick = fecharDrawer;
  $("#overlay").onclick = fecharDrawer;
  $("#btnVoltar").onclick = () => setPasso("carrinho");
  $("#btnAvancar").onclick = () => (passo === "carrinho" ? (setPasso("checkout"), $("#passoCheckout").elements.nome.focus()) : enviar());
  $("#passoCheckout").addEventListener("submit", (e) => { e.preventDefault(); enviar(); });
  $("#passoCheckout").elements.telefone.addEventListener("input", (e) => { e.target.value = mascaraTel(e.target.value); });
  $("#btnBusca").onclick = () => { const s = $("#searchBar"); s.hidden = !s.hidden; if (!s.hidden) $("#busca").focus(); };
  $("#busca").addEventListener("input", (e) => { termo = e.target.value; limite = PASSO; renderGrid(); if (termo) $("#catalogo").scrollIntoView({ block: "start" }); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharDrawer(); });

  $("#textoTopo").textContent = C.textoTopo || "";
  $(".topbar").hidden = !C.textoTopo;
  $("#ano").textContent = new Date().getFullYear();
  $("#footerWa").href = `https://wa.me/${C.whatsapp}`;
  renderChips();
  renderAtalhos();
  atualizar();
  iniciarBanners();
})();
