/* E-Company — telas próprias (Consultor E e Projetos).
   Os botões continuam sendo links de verdade (sem JavaScript, levam ao
   formulário ou à âncora). Com JavaScript:
   - [data-consultor="contexto"] abre a tela do Consultor E já sabendo de onde a
     pessoa veio (plano, área do topo, portfólio...);
   - [data-tela="projetos"] abre a tela de projetos.
   A tela abre num círculo de luz a partir do botão clicado, ganha um endereço
   (#consultor, #projetos) e o "voltar" do celular fecha. */
(() => {
  const html = document.documentElement;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  const TELAS = { consultor: document.getElementById("tela-consultor"), projetos: document.getElementById("tela-projetos") };
  if (!TELAS.consultor || !TELAS.projetos || typeof TELAS.consultor.showModal !== "function") return;
  let aberta = null;      // nome da tela aberta
  let fechando = null;    // promessa do fechamento em andamento
  let esperaFechar = [];  // quem espera o fechamento terminar

  function origem(d, x, y) {
    const w = innerWidth, h = innerHeight;
    if (x == null) { x = w / 2; y = h / 2; }
    d.style.setProperty("--ox", x + "px");
    d.style.setProperty("--oy", y + "px");
    // raio que cobre a tela inteira a partir do ponto
    d.style.setProperty("--or", Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + 20 + "px");
  }

  function mostrar(nome, { x, y, ctx, animar = true } = {}) {
    const d = TELAS[nome];
    if (aberta && aberta !== nome) esconder(aberta, false);
    if (aberta === nome && d.open) {
      if (ctx) document.dispatchEvent(new CustomEvent("e:consultor", { detail: { ctx } }));
      return;
    }
    origem(d, x, y);
    d.classList.remove("fecha");
    d.classList.toggle("entra", animar && !reduzido.matches);
    d.showModal();
    aberta = nome;
    html.classList.add("tela-aberta");
    // foco no fechar (no celular, não abre o teclado sozinho)
    d.querySelector("[data-fechar]")?.focus({ preventScroll: true });
    if (nome === "consultor") document.dispatchEvent(new CustomEvent("e:consultor", { detail: { ctx: ctx || "site" } }));
    if (nome === "projetos") {
      d.querySelector(".pf-rolo")?.scrollTo(0, 0);
      requestAnimationFrame(() => d.querySelector(".pf-rolo")?.dispatchEvent(new Event("scroll")));
    }
    window.ecMedir?.("tela_aberta", { tela: nome, origem: ctx || "" });
  }

  function esconder(nome, animar = true) {
    const d = TELAS[nome];
    if (!d?.open) return Promise.resolve();
    const fim = () => {
      d.classList.remove("fecha", "entra");
      if (d.open) d.close();
      if (aberta === nome) aberta = null;
      if (!aberta) html.classList.remove("tela-aberta");
      esperaFechar.splice(0).forEach((f) => f());
    };
    if (!animar || reduzido.matches) { fim(); return Promise.resolve(); }
    return new Promise((ok) => {
      esperaFechar.push(ok);
      d.classList.remove("entra");
      d.classList.add("fecha");
      let feito = false;
      const uma = () => { if (!feito) { feito = true; fim(); } };
      d.addEventListener("animationend", uma, { once: true });
      setTimeout(uma, 600);
    });
  }

  // abrir: guarda no histórico, para o "voltar" fechar
  function abrir(nome, opcoes = {}) {
    if (!TELAS[nome]) return;
    if (history.state?.tela !== nome) history.pushState({ tela: nome, ctx: opcoes.ctx || "" }, "", "#" + nome);
    mostrar(nome, opcoes);
  }
  // fechar: volta no histórico se fomos nós que abrimos
  function fechar() {
    if (!aberta) return Promise.resolve();
    const p = new Promise((ok) => esperaFechar.push(ok));
    if (history.state?.tela) history.back();
    else {
      esconder(aberta);
      history.replaceState(null, "", location.pathname + location.search);
    }
    return p;
  }
  addEventListener("popstate", () => {
    const t = history.state?.tela;
    if (t && TELAS[t]) mostrar(t, { ctx: history.state.ctx, animar: false });
    else if (aberta) esconder(aberta);
  });
  window.ecTelas = { abrir, fechar };

  // cliques: qualquer botão marcado, em qualquer lugar (inclusive dentro das telas)
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-consultor], [data-tela]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const r = a.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    if (a.dataset.consultor) abrir("consultor", { x, y, ctx: a.dataset.consultor });
    else abrir(a.dataset.tela, { x, y });
  });
  // Esc e botão X
  Object.values(TELAS).forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); fechar(); });
    d.querySelectorAll("[data-fechar]").forEach((b) => b.addEventListener("click", () => fechar()));
  });

  /* ---------- Projetos: capítulos, cartões que entram com a rolagem da tela,
     sites que se mexem (no mouse; no toque, quando aparecem) ---------- */
  const pf = TELAS.projetos;
  const rolo = pf.querySelector(".pf-rolo");
  const fino = matchMedia("(hover: hover) and (pointer: fine)");
  const botoesCap = [...pf.querySelectorAll("[data-pf-ir]")];
  const caps = botoesCap.map((b) => pf.querySelector("#" + b.dataset.pfIr)?.closest(".pf-cap")).filter(Boolean);
  const destaque = pf.querySelector(".pf-destaque");
  const topoNoRolo = (el) => rolo.scrollTop + el.getBoundingClientRect().top - rolo.getBoundingClientRect().top;
  botoesCap.forEach((b, i) => b.addEventListener("click", () => {
    if (caps[i]) rolo.scrollTo({ top: Math.max(0, topoNoRolo(caps[i]) - 14), behavior: reduzido.matches ? "auto" : "smooth" });
  }));

  // quadros que se revezam (sites com rolagem animada, sem link público)
  const seqs = new Map();
  pf.querySelectorAll(".pf-tela.seq").forEach((t) => {
    const imgs = [...t.querySelectorAll(".pf-img img")];
    let k = 0, timer = null;
    const passo = () => {
      imgs[k].classList.remove("on");
      k = (k + 1) % imgs.length;
      imgs[k].classList.add("on");
    };
    const s = {
      ligar() {
        if (timer || reduzido.matches || imgs.length < 2) return;
        t.classList.add("rodando");
        imgs[k].classList.add("on");
        passo();
        timer = setInterval(passo, 1400);
      },
      desligar() { clearInterval(timer); timer = null; },
    };
    seqs.set(t, s);
    // computador: o mouse liga e desliga; aparelho de toque: quem manda é a rolagem (mais abaixo)
    t.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && fino.matches && s.ligar());
    t.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && fino.matches && s.desligar());
  });

  const revelar = pf.querySelectorAll(".pf, .pf-cap-t, .sis, .sis-lista li, .pf-cta, .mk, .mk-lead");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
      const el = e.target;
      if (e.isIntersecting) el.classList.add("visto");
      if (!el.classList.contains("pf")) return;
      el.classList.toggle("vis", e.isIntersecting);
      const s = seqs.get(el.querySelector(".pf-tela.seq"));
      if (s && !fino.matches) e.isIntersecting ? s.ligar() : s.desligar();
    }), { root: rolo, threshold: 0.22 });
    revelar.forEach((el) => io.observe(el));
  } else revelar.forEach((el) => el.classList.add("visto"));

  // capítulo atual no índice + o celular do destaque sobe e desce com a rolagem
  let pfPend = false;
  function pfRolou() {
    pfPend = false;
    const alto = rolo.clientHeight;
    let atual = -1;
    caps.forEach((c, i) => { if (c.getBoundingClientRect().top - rolo.getBoundingClientRect().top < alto * 0.45) atual = i; });
    botoesCap.forEach((b, i) => b.setAttribute("aria-current", i === atual ? "true" : "false"));
    if (destaque && !reduzido.matches) {
      const r = destaque.getBoundingClientRect(), r0 = rolo.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (r0.bottom - r.top) / (alto + r.height)));
      destaque.style.setProperty("--pp", p.toFixed(3));
    }
  }
  rolo.addEventListener("scroll", () => { if (!pfPend) { pfPend = true; requestAnimationFrame(pfRolou); } }, { passive: true });
  pf.addEventListener("close", () => seqs.forEach((s) => s.desligar()));

  // endereço direto (#consultor ou #projetos): a página fica embaixo, e o
  // "voltar" fecha a tela em vez de sair do site. Espera o consultor.js carregar.
  const alvo = location.hash.slice(1);
  if (TELAS[alvo]) {
    document.addEventListener("DOMContentLoaded", () => {
      history.replaceState(null, "", location.pathname + location.search);
      abrir(alvo, { ctx: alvo === "consultor" ? "link" : "", animar: false });
    });
  }
})();
