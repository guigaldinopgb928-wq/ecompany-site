/* E-Company — aviso de cookies + Google Analytics 4 + Pixel da Meta (LGPD).
   - Nada de medição ou anúncio antes do "Aceitar": o Google Analytics e o Pixel
     da Meta só são carregados depois que a pessoa permite, cada um com a sua chave.
   - Google: modo de consentimento com tudo "negado" por padrão; os sinais de
     anúncio do Google ficam sempre negados.
   - Meta: sem coleta automática de cliques e textos (autoConfig desligado) e sem
     "correspondência avançada": nenhum nome, telefone ou resposta vai para a Meta.
     Eventos enviados: PageView, Lead (ida para o WhatsApp), Contact (botão do WhatsApp),
     ConsultorConcluido e TelaAberta, só com o plano clicado e a origem do clique.
     Nenhuma resposta dada ao Consultor E vai para o Google ou para a Meta.
   - A escolha fica no navegador (localStorage "ec-consentimento") por 12 meses.
     "Preferências de cookies" (rodapé e política) muda a escolha a qualquer hora.
     Retirar a permissão apaga os cookies do Analytics (_ga) e do Pixel (_fbp, _fbc).
   - O endereço enviado ao Google vai sem os dados do formulário.
   >>> PARA LIGAR: coloque o ID do GA4 em GA_ID e o ID do Pixel em PIXEL_ID. <<<
   Os dois IDs são públicos por natureza (aparecem no código de qualquer site que
   usa essas ferramentas); nenhuma chave secreta entra neste arquivo. */
(() => {
  const GA_ID = ""; // [PENDENTE] ex.: "G-ABC123XYZ9" (Google Analytics > Administrador > Fluxos de dados)
  const PIXEL_ID = ""; // [PENDENTE] ex.: "123456789012345" (Meta > Gerenciador de Eventos > Fontes de dados)
  const CHAVE = "ec-consentimento";
  const VERSAO = 1;
  const VALIDADE = 365 * 24 * 60 * 60 * 1000;
  const html = document.documentElement;
  const temGA = /^G-[A-Z0-9]{4,}$/.test(GA_ID);
  const temPixel = /^\d{6,20}$/.test(PIXEL_ID);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  });

  function ler() {
    try {
      const v = JSON.parse(localStorage.getItem(CHAVE));
      if (v && v.v === VERSAO && Date.now() - v.em < VALIDADE) return v;
    } catch {}
    return null;
  }
  // com o Pixel ligado, quem escolheu antes dele existir é perguntado de novo
  function escolhaFeita() {
    const r = ler();
    return !!r && (!temPixel || "anuncios" in r);
  }
  function gravar(medicao, anuncios) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, medicao: !!medicao, anuncios: !!anuncios, em: Date.now() }));
    } catch {}
  }
  function apagarCookies(padrao) {
    const host = location.hostname;
    const dominios = ["", host, "." + host.replace(/^www\./, "")];
    document.cookie
      .split(";")
      .map((c) => c.split("=")[0].trim())
      .filter((n) => padrao.test(n))
      .forEach((n) => dominios.forEach((d) => (document.cookie = `${n}=; Max-Age=0; path=/${d ? "; domain=" + d : ""}`)));
  }

  // só a página e de onde a pessoa veio (nada do que ela respondeu)
  function enderecoLimpo() {
    const u = new URL(location.href);
    const fica = new URLSearchParams();
    for (const k of ["origem", "plano", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      if (u.searchParams.has(k)) fica.set(k, u.searchParams.get(k));
    }
    const q = fica.toString();
    return u.origin + u.pathname + (q ? "?" + q : "");
  }

  /* ---------- Google Analytics ---------- */
  let gaCarregado = false;
  function ligarMedicao() {
    gtag("consent", "update", { analytics_storage: "granted" });
    if (!temGA || gaCarregado) return;
    gaCarregado = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.append(s);
    gtag("js", new Date());
    gtag("config", GA_ID, {
      page_location: enderecoLimpo(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  }
  function desligarMedicao() {
    gtag("consent", "update", { analytics_storage: "denied" });
    apagarCookies(/^(_ga|_ga_.+|_gid|_gat.*)$/);
  }

  /* ---------- Pixel da Meta ---------- */
  let pixelCarregado = false;
  function ligarAnuncios() {
    if (!temPixel) return;
    if (pixelCarregado) return window.fbq("consent", "grant");
    pixelCarregado = true;
    // carregador oficial da Meta (fbevents.js), só depois do "Aceitar"
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("consent", "grant");
    window.fbq("set", "autoConfig", false, PIXEL_ID);
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
  }
  function desligarAnuncios() {
    if (window.fbq) window.fbq("consent", "revoke");
    apagarCookies(/^(_fbp|_fbc)$/);
  }
  // eventos do site que viram eventos da Meta (só rótulos: plano, origem, tela)
  const PARA_META = {
    generate_lead: (d) => ["track", "Lead", { content_name: String(d.plano || "nao-sei"), content_category: String(d.origem || "site") }],
    consultor_concluido: (d) => ["trackCustom", "ConsultorConcluido", { origem: String(d.origem || "site") }],
    clique_whatsapp: (d) => ["track", "Contact", { content_category: String(d.origem || "site") }],
    tela_aberta: (d) => ["trackCustom", "TelaAberta", { tela: String(d.tela || "") }],
  };

  // eventos do site (só saem se a pessoa permitiu e a ferramenta está ligada)
  window.ecMedir = (evento, dados = {}) => {
    const r = ler();
    if (gaCarregado && r?.medicao) gtag("event", evento, dados);
    if (pixelCarregado && r?.anuncios && PARA_META[evento]) window.fbq(...PARA_META[evento](dados));
  };

  /* ---------- aviso ---------- */
  function fecharAviso() {
    document.querySelector(".ck")?.remove();
  }
  function escolher(medicao, anuncios) {
    gravar(medicao, anuncios);
    fecharAviso();
    if (medicao) ligarMedicao();
    else desligarMedicao();
    if (anuncios) ligarAnuncios();
    else desligarAnuncios();
  }
  function mostrarAviso() {
    if (escolhaFeita() || document.querySelector(".ck")) return;
    const usos = temPixel
      ? "o Google Analytics, para entender como o site é usado, e o Pixel da Meta, para medir os nossos anúncios"
      : "o Google Analytics para entender como o site é usado";
    const b = document.createElement("section");
    b.className = "ck";
    b.setAttribute("aria-label", "Aviso de cookies");
    b.innerHTML =
      '<p class="ck-t">Cookies e privacidade</p>' +
      `<p>Usamos o necessário para o site funcionar e, se você permitir, ${usos}. Você escolhe. <a href="privacidade.html">Política de privacidade</a></p>` +
      '<div class="ck-acoes">' +
      '<button type="button" class="ck-btn" data-ck="recusar">Recusar</button>' +
      '<button type="button" class="ck-btn forte" data-ck="aceitar">Aceitar</button>' +
      '<button type="button" class="ck-btn leve" data-ck="config">Personalizar</button>' +
      "</div>";
    b.addEventListener("click", (e) => {
      const a = e.target.closest("[data-ck]")?.dataset.ck;
      if (a === "aceitar") escolher(true, true);
      else if (a === "recusar") escolher(false, false);
      else if (a === "config") abrirPreferencias();
    });
    document.body.append(b);
  }

  /* ---------- preferências ---------- */
  function abrirPreferencias() {
    let d = document.getElementById("ck-modal");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "ck-modal";
      d.className = "ck-modal";
      d.setAttribute("aria-labelledby", "ck-mt");
      d.innerHTML =
        '<form method="dialog">' +
        '<h2 id="ck-mt">Preferências de cookies</h2>' +
        '<p>Escolha o que o site pode usar. Dá para mudar quando quiser pelo rodapé. Detalhes na <a href="privacidade.html">política de privacidade</a>.</p>' +
        '<div class="ck-linha"><div><b>Necessários</b><span>Guardam a sua escolha sobre cookies e se a abertura do site já passou nesta visita. Sempre ativos.</span></div>' +
        '<label class="ck-chave"><input type="checkbox" checked disabled aria-label="Necessários, sempre ativos"><i></i></label></div>' +
        '<div class="ck-linha"><div><b>Medição (Google Analytics)</b><span>Contam visitas e cliques de forma estatística, para melhorar o site. Não usamos para anúncios.</span></div>' +
        '<label class="ck-chave"><input type="checkbox" name="medicao" aria-label="Medição com Google Analytics"><i></i></label></div>' +
        (temPixel
          ? '<div class="ck-linha"><div><b>Anúncios (Pixel da Meta)</b><span>Contam à Meta quem chegou pelos anúncios da E‑Company no Instagram e no Facebook, para medir resultado e mostrar os nossos anúncios a quem já visitou o site. Sem o seu nome, telefone ou respostas.</span></div>' +
            '<label class="ck-chave"><input type="checkbox" name="anuncios" aria-label="Anúncios com o Pixel da Meta"><i></i></label></div>'
          : "") +
        '<div class="ck-acoes"><button class="ck-btn" value="salvar">Salvar escolhas</button><button class="ck-btn forte" value="todos">Aceitar todos</button></div>' +
        "</form>";
      document.body.append(d);
      d.addEventListener("close", () => {
        if (d.returnValue === "todos") escolher(true, true);
        else if (d.returnValue === "salvar") escolher(d.querySelector('[name="medicao"]').checked, !!d.querySelector('[name="anuncios"]')?.checked);
      });
    }
    const r = ler();
    d.querySelector('[name="medicao"]').checked = !!r?.medicao;
    const anuncios = d.querySelector('[name="anuncios"]');
    if (anuncios) anuncios.checked = !!r?.anuncios;
    d.returnValue = "";
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
  }

  /* ---------- partida ---------- */
  const inicial = ler();
  if (inicial?.medicao) ligarMedicao();
  if (inicial?.anuncios) ligarAnuncios();
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-ck-abrir]")) {
      e.preventDefault();
      abrirPreferencias();
    }
    // de qual botão a pessoa foi para o formulário
    const a = e.target.closest('a[href*="diagnostico.html"]');
    if (a) window.ecMedir("clique_cta", { origem: new URL(a.href, location.href).searchParams.get("origem") || "sem-origem" });
  });
  // o aviso aparece depois da abertura (para não cobrir a entrada)
  if (!escolhaFeita()) {
    if (html.classList.contains("abrindo")) {
      document.addEventListener("e:abertura-fim", () => setTimeout(mostrarAviso, 700), { once: true });
      setTimeout(() => !html.classList.contains("abrindo") && mostrarAviso(), 5200);
    } else mostrarAviso();
  }
})();
