/* E-Company — formulário de diagnóstico (diagnostico.html).
   3 etapas -> uma mensagem organizada -> abre o WhatsApp da E-Company com ela.
   As respostas não são guardadas: sem servidor, sem cookie. A mensagem só
   chega à E-Company quando a pessoa toca em "enviar" no WhatsApp. */
(() => {
  // >>> número que recebe os contatos (55 = Brasil, 15 = DDD) <<<
  const WHATSAPP = "5515996713345";

  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const form = $("#form");
  if (!form) return;

  const etapas = $$(".fm-etapa", form);
  const passos = $$(".fm-passos li", form);
  const barra = $(".fm-barra i", form);
  const status = $(".fm-status", form);
  const pronto = $(".fm-pronto", form);
  let atual = 0;

  /* ---------- pré-marcar pelo botão que trouxe a pessoa ---------- */
  const url = new URLSearchParams(location.search);
  const plano = url.get("plano");
  if (plano) {
    const r = $(`input[name="plano"][data-chave="${CSS.escape(plano)}"]`, form);
    if (r) r.checked = true;
  }
  // faixa de faturamento que veio do Consultor E (só a faixa, nada pessoal)
  const FAIXAS = { 10: "Até R$ 10 mil", 50: "R$ 10 mil a R$ 50 mil", 100: "R$ 50 mil a R$ 100 mil", 500: "R$ 100 mil a R$ 500 mil", mais: "Acima de R$ 500 mil" };
  const faixa = FAIXAS[url.get("fat")];
  if (faixa) {
    const f = $$('input[name="faturamento"]', form).find((i) => i.value === faixa);
    if (f) f.checked = true;
  }
  (url.get("quero") || "").split(",").forEach((k) => {
    const c = k && $(`input[name="quero"][data-chave="${CSS.escape(k.trim())}"]`, form);
    if (c) c.checked = true;
  });
  const ORIGENS = {
    menu: "botão do menu",
    "topo-marketing": "topo do site (Marketing)",
    "topo-tech": "topo do site (Tech)",
    "topo-lojas": "topo do site (Lojas)",
    "topo-gestao": "topo do site (Gestão)",
    "projeto-ao-vivo": "portfólio (projeto sem link público)",
    sistemas: "portfólio (sistemas próprios)",
    solucoes: "seção de soluções",
    "plano-ecom": "plano Ecom",
    "plano-performance": "plano Performance",
    "plano-ai-master": "plano AI Master",
    "para-ecommerce": "seção Para quem é (e-commerce)",
    "para-saas": "seção Para quem é (SaaS)",
    "para-servicos": "seção Para quem é (serviço)",
    fecho: "final do site",
    portfolio: "botão Solicitar portfólio",
    "consultor-ecom": "Consultor E (indicou o plano Ecom)",
    "consultor-performance": "Consultor E (indicou o plano Performance)",
    "consultor-master": "Consultor E (indicou o AI Master)",
    "consultor-cedo": "Consultor E (disse que ainda não é a hora)",
    consultor: "Consultor E",
  };
  const origemBruta = (url.get("origem") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
  const origem = ORIGENS[origemBruta] || (origemBruta ? origemBruta : "");

  /* ---------- campos que aparecem conforme a resposta ---------- */
  const campoDono = $('[data-se="dono"]', form);
  const inputDono = $("#f-dono");
  const campoNichoOutro = $('[data-se="nicho-outro"]', form);
  const inputNichoOutro = $("#f-nicho-outro");
  function condicionais() {
    const cargo = form.elements.cargo.value;
    const mostraDono = !!cargo && cargo !== "Dono(a) ou sócio(a)";
    campoDono.hidden = !mostraDono;
    inputDono.required = mostraDono;
    const outro = form.elements.nicho.value === "outro";
    campoNichoOutro.hidden = !outro;
    inputNichoOutro.required = outro;
  }
  form.addEventListener("change", (e) => {
    condicionais();
    // corrigiu o campo? some o aviso
    const campo = e.target.closest(".fm-campo");
    if (campo && campo.classList.contains("erro")) validarCampo(campo);
  });
  form.addEventListener("input", (e) => {
    const campo = e.target.closest(".fm-campo");
    if (campo && campo.classList.contains("erro")) validarCampo(campo);
  });
  condicionais();

  /* ---------- validação (mensagens em português, sem balão do navegador) ---------- */
  function vazio(el) {
    if (el.type === "radio" || el.type === "checkbox") return !$$(`input[name="${el.name}"]`, form).some((i) => i.checked);
    return !el.value.trim();
  }
  function validarCampo(campo) {
    if (campo.hidden) return true;
    const els = $$("input, select, textarea", campo);
    let ok = true;
    if (campo.querySelector('input[name="quero"]')) ok = !vazio(campo.querySelector('input[name="quero"]'));
    else ok = !els.some((el) => el.required && vazio(el));
    campo.classList.toggle("erro", !ok);
    const msg = $(".fm-msg", campo);
    if (msg) msg.textContent = ok ? "" : msg.dataset.msg;
    els.forEach((el) => {
      if (el.type !== "radio" && el.type !== "checkbox") el.setAttribute("aria-invalid", ok ? "false" : "true");
    });
    return ok;
  }
  function validarEtapa(i) {
    const campos = $$(".fm-campo", etapas[i]).filter((c) => !c.parentElement.closest(".fm-campo"));
    let primeiro = null;
    campos.forEach((c) => {
      if (!validarCampo(c) && !primeiro) primeiro = c;
    });
    if (primeiro) {
      const alvo = $("input:not([type=hidden]), select, textarea", primeiro);
      alvo && alvo.focus({ preventScroll: true });
      primeiro.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      status.textContent = $(".fm-msg", primeiro)?.textContent || "Confira os campos destacados.";
      return false;
    }
    return true;
  }

  /* ---------- navegar entre as etapas ---------- */
  function irPara(i, foco = true) {
    if (i === atual) return;
    const voltando = i < atual;
    etapas[atual].classList.remove("on", "volta");
    atual = i;
    etapas[i].classList.toggle("volta", voltando);
    etapas[i].classList.add("on");
    passos.forEach((p, k) => {
      p.classList.toggle("on", k === i);
      p.classList.toggle("feito", k < i);
      if (k === i) p.setAttribute("aria-current", "step");
      else p.removeAttribute("aria-current");
    });
    barra.style.width = ((i + 1) / etapas.length) * 100 + "%";
    status.textContent = `Etapa ${i + 1} de ${etapas.length}: ${$("legend", etapas[i]).textContent}`;
    const topo = form.getBoundingClientRect().top;
    if (topo < 0) form.scrollIntoView({ block: "start" });
    if (foco) {
      const primeiro = $("input:not([type=hidden]), select, textarea", etapas[i]);
      primeiro && primeiro.focus({ preventScroll: true });
    }
  }
  passos[0].setAttribute("aria-current", "step");
  $$("[data-ir]", form).forEach((b) =>
    b.addEventListener("click", () => {
      const destino = Number(b.dataset.ir);
      if (destino > atual && !validarEtapa(atual)) return;
      irPara(destino);
    })
  );
  // clicar numa etapa já feita volta para ela
  passos.forEach((p, k) => {
    p.addEventListener("click", () => {
      if (k < atual) irPara(k);
    });
  });
  // Enter num campo avança a etapa (em vez de enviar o formulário inteiro)
  form.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.target.tagName === "TEXTAREA" || e.target.tagName === "BUTTON") return;
    if (atual < etapas.length - 1) {
      e.preventDefault();
      if (validarEtapa(atual)) irPara(atual + 1);
    }
  });

  /* ---------- montar a mensagem do WhatsApp ---------- */
  const limpo = (v) => String(v || "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
  function mensagem() {
    const f = form.elements;
    const quero = $$('input[name="quero"]:checked', form).map((c) => c.value);
    const nicho = f.nicho.value === "outro" ? limpo(f.nichoOutro.value) : limpo(f.nicho.value);
    const linhas = [
      "Olá, E-Company! Vim pelo site e quero conversar sobre o meu e-commerce.",
      "",
      `*Nome:* ${limpo(f.nome.value)}`,
      `*Cargo:* ${limpo(f.cargo.value)}`,
    ];
    if (!campoDono.hidden && limpo(f.dono.value)) linhas.push(`*Dono(a) ou sócio(a):* ${limpo(f.dono.value)}`);
    linhas.push(
      `*Empresa:* ${limpo(f.empresa.value)}`,
      `*Nicho:* ${nicho}`,
      `*O que vende:* ${limpo(f.vende.value)}`,
      `*Faturamento mensal:* ${limpo(f.faturamento.value)}`
    );
    if (limpo(f.site.value)) linhas.push(`*Site ou Instagram:* ${limpo(f.site.value)}`);
    linhas.push("", `*O que eu quero:* ${quero.join("; ")}`, `*Plano de interesse:* ${limpo(f.plano.value) || "Ainda não sei"}`);
    if (limpo(f.mensagem.value)) linhas.push(`*Mais detalhes:* ${limpo(f.mensagem.value)}`);
    if (origem) linhas.push("", `_Origem no site: ${origem}_`);
    return linhas.join("\n");
  }
  const linkWhats = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // confere todas as etapas; se faltar algo, leva até lá
    for (let i = 0; i < etapas.length; i++) {
      if (!validarEtapa(i)) {
        if (i !== atual) {
          irPara(i, false);
          validarEtapa(i);
        }
        return;
      }
    }
    const link = linkWhats();
    // medição (só se a pessoa aceitou os cookies): nenhum dado pessoal vai junto
    window.ecMedir?.("generate_lead", { plano: form.elements.plano.value || "nao-sei", origem: origemBruta || "direto" });
    $("#abrir-whats").href = link;
    // abre o WhatsApp (app no celular; WhatsApp Web/desktop no computador)
    const janela = window.open(link, "_blank");
    if (janela) {
      try { janela.opener = null; } catch (err) {}
    } else {
      location.href = link; // bloqueador de pop-up: abre na mesma aba
    }
    etapas.forEach((et) => et.classList.remove("on"));
    $$(".fm-passos, .fm-barra", form).forEach((el) => (el.hidden = true));
    pronto.hidden = false;
    pronto.focus({ preventScroll: true });
    form.scrollIntoView({ block: "start" });
  });

  const ano = $("#ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();
