/* E-Company — interface (sem dependências).
   O E 3D fica em e3d.js; aqui ficam os universos do hero, rolagem, menu,
   revelações, números, planos e microinterações. Tudo tem estado de repouso:
   sem JS a página aparece inteira; com "reduzir movimento", nada se mexe. */
(() => {
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ================= HERO: Marketing / Tech / Gestão ================= */
  const hero = $(".hero");
  const MUNDOS = [
    // cada botão abre o Consultor E já sabendo o interesse (telas.js);
    // sem JavaScript, leva ao formulário (diagnostico.html)
    { chave: "marketing", palavra: "MARKETING", cta: "Quero vender mais", href: "diagnostico.html?quero=marketing&origem=topo-marketing", ctx: "topo-marketing" },
    { chave: "tech", palavra: "TECH", cta: "Quero automatizar minha loja", href: "diagnostico.html?quero=ia&origem=topo-tech", ctx: "topo-tech" },
    { chave: "gestao", palavra: "GESTÃO", cta: "Quero saber quanto sobra", href: "diagnostico.html?quero=gestao&origem=topo-gestao", ctx: "topo-gestao" },
  ];
  let atual = 0;
  const palavra = $(".hero-word");
  const heroCta = $(".hero-cta");
  const tabs = $$('[role="tab"]');
  const tabsBox = $(".world-tabs");

  function letras(txt) {
    const wd = document.createElement("span");
    wd.className = "wd";
    [...txt].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "l";
      s.style.setProperty("--i", i);
      s.textContent = ch;
      wd.append(s);
    });
    palavra.replaceChildren(wd);
  }

  function moverIndicador() {
    const t = tabs[atual];
    if (!t || !tabsBox) return;
    const pad = 8;
    tabsBox.style.setProperty("--tx", t.offsetLeft + pad + "px");
    tabsBox.style.setProperty("--tw", t.offsetWidth - pad * 2 + "px");
  }

  function selecionar(i, porUsuario = true) {
    i = (i + MUNDOS.length) % MUNDOS.length;
    if (porUsuario) hero.classList.add("manual");
    if (i === atual) return;
    atual = i;
    const m = MUNDOS[i];
    hero.dataset.world = m.chave;

    letras(m.palavra);
    palavra.classList.remove("swap");
    void palavra.offsetWidth;
    palavra.classList.add("swap");

    $$(".copy").forEach((c) => c.classList.toggle("on", Number(c.dataset.w) === i));
    heroCta.classList.add("troca");
    setTimeout(() => {
      $(".cta-lbl", heroCta).textContent = m.cta;
      heroCta.href = m.href;
      heroCta.dataset.consultor = m.ctx;
      heroCta.classList.remove("troca");
    }, reduced.matches ? 0 : 260);

    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
    });
    $("#hero-painel").setAttribute("aria-labelledby", "tab-" + i);
    $$(".dot").forEach((d) => d.setAttribute("aria-current", Number(d.dataset.slide) === i));
    moverIndicador();
    document.dispatchEvent(new CustomEvent("e:mundo", { detail: { indice: i, chave: m.chave } }));
  }

  if (hero) {
    letras(MUNDOS[0].palavra);
    moverIndicador();
    addEventListener("resize", moverIndicador);
    document.fonts?.ready.then(moverIndicador);

    $$("[data-slide]").forEach((el) => el.addEventListener("click", () => selecionar(Number(el.dataset.slide))));
    $(".arrow.prev").addEventListener("click", () => selecionar(atual - 1));
    $(".arrow.next").addEventListener("click", () => selecionar(atual + 1));
    tabsBox.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      selecionar(atual + (e.key === "ArrowRight" ? 1 : -1));
      tabs[atual].focus();
    });

    // autoplay: a barrinha do ponto ativo enche (CSS); quando termina, troca.
    // Pausa com o mouse em cima / foco; para de vez quando a pessoa escolhe.
    $$(".dot i").forEach((barra) =>
      barra.addEventListener("animationend", () => {
        if (!hero.classList.contains("manual")) selecionar(atual + 1, false);
      })
    );
    if (!reduced.matches && "IntersectionObserver" in window) {
      new IntersectionObserver(
        ([e]) => hero.classList.toggle("auto", e.isIntersecting && e.intersectionRatio > 0.55),
        { threshold: [0, 0.55, 1] }
      ).observe(hero);
    }
    document.addEventListener("visibilitychange", () => hero.classList.toggle("parado", document.hidden));

    // fim da abertura: o portal abre, a palavra gigante e os textos entram
    document.addEventListener("e:abertura-sai", () => {
      hero.classList.add("chegou");
      palavra.classList.remove("swap");
      void palavra.offsetWidth;
      palavra.classList.add("swap");
    });

    // paralaxe: mouse (camadas em velocidades diferentes) e rolagem
    let alvoX = 0, alvoY = 0, px = 0, py = 0, rodando = false;
    function passo() {
      px += (alvoX - px) * 0.08;
      py += (alvoY - py) * 0.08;
      hero.style.setProperty("--px", px.toFixed(4));
      hero.style.setProperty("--py", py.toFixed(4));
      if (Math.abs(alvoX - px) > 0.001 || Math.abs(alvoY - py) > 0.001) requestAnimationFrame(passo);
      else rodando = false;
    }
    function animar() {
      if (!rodando) {
        rodando = true;
        requestAnimationFrame(passo);
      }
    }
    hero.addEventListener("pointermove", (e) => {
      if (reduced.matches || e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      alvoX = (e.clientX - r.left) / r.width - 0.5;
      alvoY = (e.clientY - r.top) / r.height - 0.5;
      alvoX *= 2;
      alvoY *= 2;
      animar();
    });
    hero.addEventListener("pointerleave", () => {
      alvoX = alvoY = 0;
      animar();
    });
  }

  /* ================= manifesto: cada palavra vira um <span> que acende ================= */
  const manifesto = $(".manifesto");
  const mfTexto = $(".mf-texto");
  let palavrasMf = [];
  if (mfTexto) {
    const pedacos = [];
    mfTexto.childNodes.forEach((no) => {
      const destaque = no.nodeType === 1; // <em>
      (no.textContent || "").split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) return pedacos.push(document.createTextNode(" "));
        const s = document.createElement("span");
        s.className = "w" + (destaque ? " fx" : "");
        s.textContent = t;
        pedacos.push(s);
      });
    });
    const leitor = document.createElement("span"); // leitor de tela lê a frase inteira, uma vez
    leitor.className = "sr";
    leitor.textContent = mfTexto.textContent.replace(/\s+/g, " ").trim();
    pedacos.forEach((p) => p.nodeType === 1 && p.setAttribute("aria-hidden", "true"));
    mfTexto.replaceChildren(leitor, ...pedacos);
    palavrasMf = $$(".w", mfTexto);
  }

  /* ================= rolagem: menu, paralaxe do hero, travas, manifesto, método ================= */
  const nav = $("#nav");
  const metodo = $(".method");
  const passos = $$(".step");
  const travas = $$(".tr");
  const fundador = $(".founder");
  const servicos = $$(".sv");
  const luzes = [...$$(".plan"), ...(fundador ? [fundador] : [])];
  let ultimoY = scrollY, pendente = false;
  function aoRolar() {
    pendente = false;
    if (document.documentElement.classList.contains("tela-aberta")) return;
    const y = scrollY;
    const H = innerHeight;

    // a dor é riscada quando a linha passa do meio da tela; a resposta aparece
    travas.forEach((t) => {
      const r = t.getBoundingClientRect();
      const p = reduced.matches ? 1 : clamp((H * 0.74 - r.top) / (H * 0.22));
      t.style.setProperty("--tp", p.toFixed(3));
      t.classList.toggle("feito", p > 0.82);
    });

    // manifesto: as palavras acendem na ordem, conforme a rolagem
    if (manifesto && palavrasMf.length) {
      const r = manifesto.getBoundingClientRect();
      const curso = Math.max(1, r.height - H);
      const p = reduced.matches ? 1 : clamp((-r.top + H * 0.15) / (curso * 0.9));
      manifesto.style.setProperty("--mfp", p.toFixed(3));
      const acesas = Math.round(p * palavrasMf.length);
      palavrasMf.forEach((w, i) => w.classList.toggle("on", i < acesas));
    }

    // fundador: a foto sobe um pouco mais rápido que o cartão
    if (fundador && !reduced.matches) {
      const r = fundador.getBoundingClientRect();
      fundador.style.setProperty("--fp", clamp((H - r.top) / (H + r.height)).toFixed(3));
    }

    // no toque não existe "passar o mouse": a rolagem faz esse papel.
    // A linha de serviço que cruza o meio da tela acende; a luz dos cartões
    // (planos e fundador) desce junto com a rolagem.
    if (!fine.matches && !reduced.matches) {
      let perto = null, dist = Infinity;
      servicos.forEach((sv) => {
        const r = sv.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - H * 0.55);
        if (d < dist) { dist = d; perto = sv; }
      });
      servicos.forEach((sv) => sv.classList.toggle("ativo", sv === perto && dist < H * 0.2));
      luzes.forEach((c) => {
        const r = c.getBoundingClientRect();
        const p = clamp((H * 0.9 - r.top) / (H * 0.9 + r.height * 0.4));
        const dentro = r.top < H * 0.85 && r.bottom > H * 0.15;
        c.classList.toggle("luz", dentro);
        if (dentro) {
          c.style.setProperty("--mx", 30 + 40 * p + "%");
          c.style.setProperty("--my", p * 100 + "%");
        }
      });
    }

    nav.classList.toggle("solid", y > 24);
    // some ao descer rápido no meio da página, volta ao subir
    if (y > innerHeight * 1.2 && y > ultimoY + 6) nav.classList.add("hide");
    else if (y < ultimoY - 6 || y < innerHeight) nav.classList.remove("hide");
    ultimoY = y;

    if (hero && !reduced.matches) hero.style.setProperty("--sp", clamp(y / hero.offsetHeight).toFixed(4));

    if (metodo) {
      const r = metodo.getBoundingClientRect();
      const p = reduced.matches ? 1 : clamp((innerHeight * 0.78 - r.top) / (r.height * 0.7));
      metodo.style.setProperty("--mp", p.toFixed(4));
      passos.forEach((s, k) => s.classList.toggle("on", p >= (k + 0.35) / 4));
    }
  }
  addEventListener("scroll", () => {
    if (!pendente) {
      pendente = true;
      requestAnimationFrame(aoRolar);
    }
  }, { passive: true });
  aoRolar();

  // menu do celular
  const toggle = $(".menu-toggle");
  const links = $("#nav-links");
  toggle?.addEventListener("click", () => {
    const aberto = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", aberto);
    toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
  $$("#nav-links a").forEach((a) => a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }));

  /* ================= revelar na rolagem + números ================= */
  $$('[data-reveal="lines"]').forEach((h) => $$(".ln", h).forEach((ln, i) => ln.style.setProperty("--i", i)));

  function contar(el) {
    const ate = Number(el.dataset.to), pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    if (reduced.matches) return;
    const ini = performance.now(), dur = 1700;
    const f = (agora) => {
      const t = clamp((agora - ini) / dur);
      const e = 1 - Math.pow(2, -10 * t);
      el.textContent = pre + Math.round(ate * e) + suf;
      if (t < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$(".cnt", e.target).forEach(contar);
        io.unobserve(e.target);
      }),
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
    );
    $$("[data-reveal]").forEach((el) => io.observe(el));
  } else {
    $$("[data-reveal]").forEach((el) => el.classList.add("in"));
  }

  /* ================= planos: filtros, ficha do plano, luz do cursor =================
     "Todos": os 3 cartões lado a lado. Um plano escolhido (filtro ou "Ver detalhes"):
     só ele, no centro, com a ficha ao lado (o que entra, como funciona, o que não entra).
     Durante a troca a grade some por um instante e o E 3D do plano escolhido entra de novo. */
  const cards = $$(".plan");
  const grade = $(".plan-grid");
  const fichas = $$(".plan-ficha");
  const botoesFiltro = $$(".filters [data-filter]");
  let filtroAtual = "all";
  let trocaTimer = null;
  function filtrar(f, rolar = false) {
    if (!grade || f === filtroAtual) return;
    filtroAtual = f;
    botoesFiltro.forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.filter === f)));
    const aplicar = () => {
      cards.forEach((c) => { c.hidden = !(f === "all" || c.dataset.plan === f); });
      fichas.forEach((x) => { x.hidden = x.dataset.ficha !== f; });
      grade.classList.toggle("foco", f !== "all");
      cards.forEach((c) => { const d = $("details", c); if (d) d.open = false; });
      if (rolar) {
        const topo = grade.getBoundingClientRect().top;
        if (topo < 70 || topo > innerHeight * 0.6) scrollTo({ top: scrollY + topo - 120, behavior: reduced.matches ? "auto" : "smooth" });
      }
    };
    clearTimeout(trocaTimer);
    if (reduced.matches) return aplicar();
    grade.classList.add("troca");
    trocaTimer = setTimeout(() => {
      aplicar();
      void grade.offsetWidth;
      grade.classList.remove("troca");
    }, 260);
  }
  botoesFiltro.forEach((b) => b.addEventListener("click", () => filtrar(b.dataset.filter)));
  $$("[data-ver-todos]").forEach((b) => b.addEventListener("click", () => filtrar("all", true)));
  // com JavaScript, "Ver detalhes" abre a ficha completa do plano (sem JavaScript, abre o texto curto)
  cards.forEach((c) => {
    const s = $("details summary", c);
    if (s) s.addEventListener("click", (e) => {
      e.preventDefault();
      filtrar(c.dataset.plan, true);
    });
  });

  if (fine.matches) {
    [...cards, ...$$(".founder, .pf-tela")].forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      c.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    }));
  }

  /* ================= botões magnéticos ================= */
  if (fine.matches && !reduced.matches) {
    $$(".cta:not(summary)").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--ix", ((e.clientX - r.left) / r.width - 0.5) * 10 + "px");
        b.style.setProperty("--iy", ((e.clientY - r.top) / r.height - 0.5) * 8 + "px");
      });
      b.addEventListener("pointerleave", () => {
        b.style.removeProperty("--ix");
        b.style.removeProperty("--iy");
      });
    });
  }

  const ano = $("#ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();

/* Tela infinita: no celular, a barra do navegador (theme-color) ganha a cor do que está no topo
   da tela (o azul de cada mundo no topo, o creme das seções claras, o azul das telas e do rodapé),
   então barra e página parecem uma superfície só. */
(() => {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta || !document.elementsFromPoint) return;
  const html = document.documentElement;
  // no topo, a cor da beirada de cima de cada mundo (--topo no estilo.css)
  const topoHero = (e) => getComputedStyle(e).getPropertyValue("--topo").trim() || "#081a43";
  const PAPEL = "#f5f4f0"; // o creme do body (pintado como imagem, por isso não aparece em backgroundColor)
  const vazio = (c) => !c || c === "transparent" || /^rgba\(.*,\s*0\)$/.test(c);
  const cor = () => {
    if (html.classList.contains("abrindo")) return "#030b24";
    const tela = document.querySelector("dialog.tela[open]");
    if (tela) return getComputedStyle(tela).backgroundColor;
    const alvo = document.elementsFromPoint(6, 1).find((e) => !e.closest(".nav, .ck, #abertura"));
    for (let e = alvo; e && e !== html; e = e.parentElement) {
      if (e === document.body) return PAPEL;
      if (e.classList.contains("hero")) return topoHero(e);
      const c = getComputedStyle(e).backgroundColor;
      if (!vazio(c)) return c;
    }
    return getComputedStyle(html).backgroundColor;
  };
  let atual = meta.content, pend = false;
  const corEm = (y) => {
    const alvo = document.elementsFromPoint(6, y).find((e) => !e.closest(".nav, .ck, #abertura"));
    for (let e = alvo; e && e !== html; e = e.parentElement) {
      if (e === document.body) return PAPEL;
      if (e.classList.contains("hero")) return topoHero(e);
      const c = getComputedStyle(e).backgroundColor;
      if (!vazio(c)) return c;
    }
    return null;
  };
  // fundo-base (o que aparece ao puxar além do topo ou do fim, e nas bordas de navegadores de apps):
  // no começo da página, a cor do topo; depois, a cor de baixo da tela
  let base = "";
  const atualizar = () => {
    pend = false;
    const c = cor();
    if (c && c !== atual) meta.content = atual = c;
    // a faixa do relógio usa esta cor: fica com a cor do topo da tela; só no fim da página (onde dá para
    // puxar além do rodapé) passa à cor de baixo
    const noFim = scrollY + innerHeight >= html.scrollHeight - 80;
    const b = document.querySelector("dialog.tela[open]") || html.classList.contains("abrindo") || !noFim ? c : corEm(innerHeight - 3) || c;
    if (b && b !== base) html.style.backgroundColor = base = b;
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(atualizar); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  // a cor do mundo troca em 1 s: confere de novo quando a troca termina
  document.addEventListener("e:mundo", () => { pedir(); setTimeout(pedir, 1100); });
  setInterval(() => { if (!document.hidden) atualizar(); }, 700);
  atualizar();
})();
