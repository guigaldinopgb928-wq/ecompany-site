/* E-Company — Consultor E (tela #tela-consultor, aberta por telas.js).
   Conversa curta que entende o momento da loja, indica o plano (ou diz com
   franqueza que ainda não é a hora) e passa a pessoa para o WhatsApp da
   E-Company com a ficha pronta.
   - Começa sabendo de onde a pessoa veio (o botão que ela apertou).
   - Roda inteiro no navegador: nada é enviado nem guardado. A ficha só sai
     quando a pessoa toca em "Continuar no WhatsApp" e envia a mensagem lá.
   - As regras ficam em recomendar() (simples e explicáveis; não é IA).
   - Poucas saídas: a conversa só termina no WhatsApp (ou no X da tela).
     No fim, uma cortina se fecha e o WhatsApp abre com a ficha. */
(() => {
  const tela = document.getElementById("tela-consultor");
  if (!tela) return;
  const WHATSAPP = "5515996713345";
  const log = tela.querySelector(".co-log");
  const resp = tela.querySelector(".co-resp");
  const reini = tela.querySelector(".co-reini");
  const prog = tela.querySelector(".co-prog");
  const toque = matchMedia("(hover: none), (pointer: coarse)");
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  const CANCELADO = Symbol("cancelado");
  let rodada = 0;
  let r = {};

  /* ---------- de onde a pessoa veio ---------- */
  const CONTEXTOS = {
    "topo-marketing": ["Vender mais (marketing)", "Vi que você quer vender mais."],
    "topo-tech": ["Automatizar a loja (tecnologia e IA)", "Vi que você quer automatizar a sua loja."],
    "topo-lojas": ["Loja própria vendendo", "Vi que você quer a sua loja vendendo."],
    "topo-gestao": ["Gestão e controle da operação", "Vi que você quer a operação no controle: margem, estoque e caixa."],
    sistemas: ["Sistema próprio (CRM, loja, estoque)", "Vi que você quer ver os nossos sistemas. A demonstração é ao vivo, com um especialista."],
    "projeto-ao-vivo": ["Ver um projeto ao vivo", "Esse projeto não tem link aberto: o especialista mostra ao vivo, na conversa."],
    relatorio: ["Relatório semanal e gestão", "Vi que você quer ver o nosso relatório. Os números de cada cliente são dele: o especialista mostra um exemplo ao vivo, na conversa."],
    solucoes: ["Plano para a loja", "Vi que você quer um plano para a sua loja."],
    "plano-ecom": ["Plano Ecom", "Vi que você se interessou pelo plano <b>Ecom</b>."],
    "plano-performance": ["Plano Performance", "Vi que você se interessou pelo plano <b>Performance</b>."],
    "plano-master": ["Plano AI Master", "Vi que você se interessou pelo <b>AI Master</b>."],
    planos: ["Descobrir o plano certo", "Vou te ajudar a achar o plano certo."],
    cenarios: ["Descobrir o plano certo", "Vou te ajudar a achar o caminho certo."],
    especialista: ["Falar com um especialista", "Antes de te passar para um especialista, preciso entender a sua operação."],
    portfolio: ["Loja ou site como os do portfólio", "Vi que você olhou os nossos projetos."],
  };

  /* ---------- textos ---------- */
  const DORES = {
    vendas: ["Não vendo o suficiente", "vender mais"],
    marketplace: ["Dependo do marketplace", "depender menos do marketplace"],
    loja: ["Não tenho loja ou ela não converte", "ter uma loja que vende"],
    gestao: ["Não sei quanto sobra no fim do mês", "saber quanto sobra no fim do mês"],
    manual: ["Muita coisa feita na mão", "tirar o trabalho manual da operação"],
    escala: ["Quero escalar o que já funciona", "escalar o que já funciona"],
  };
  const CANAIS = { mkt: "Só em marketplace", loja: "Na minha loja virtual", ambos: "Loja própria e marketplace", nada: "Ainda não vendo online" };
  const FATS = { 0: "Ainda não faturo", 10: "Até R$ 10 mil", 50: "R$ 10 mil a 50 mil", 100: "R$ 50 mil a 100 mil", 500: "R$ 100 mil a 500 mil", mais: "Acima de R$ 500 mil" };
  const VERBAS = { sim: "Sim, já invisto", pouca: "Tenho, mas pouca", nao: "Ainda não" };
  const PLANOS = {
    ecom: { nome: "Ecom", preco: "R$ 1.200/mês" },
    performance: { nome: "Performance", preco: "Valor sob consulta" },
    master: { nome: "AI Master", preco: "Proposta personalizada" },
  };
  const PASSOS = 7; // situação, canal, faturamento, verba, indicação, nome, loja

  // palavras do texto livre -> dor provável (ganha a que tiver mais pistas)
  const PISTAS = {
    manual: /atendiment|whats|respond|planilh|estoque|\berp\b|nota fiscal|manual|na m[aã]o|automa|rob[oô]|\bia\b|intelig[eê]ncia|processo|operac|sozinh/g,
    marketplace: /marketplace|shopee|mercado ?livre|\bml\b|amazon|magalu|magazine|shein|comiss|taxa/g,
    gestao: /lucro|margem|caixa|custo|sobra|financ|gest[aã]o|preju|precifica|dinheiro|n[uú]mero/g,
    loja: /\bsite\b|loja virtual|loja pr[oó]pria|shopify|nuvemshop|tray|woocommerce|wordpress|convers|checkout|carrinho|n[aã]o tenho loja|criar (a|uma|minha) loja/g,
    escala: /escal|crescer|dobrar|expandir|pr[oó]ximo n[ií]vel|mais canais|faturar mais/g,
    vendas: /vend|cliente|tr[aá]fego|an[uú]nci|\bads\b|meta|facebook|instagram|google|tiktok|criativ|v[ií]deo|campanha|pedido/g,
  };
  function detectar(texto) {
    const t = texto.toLowerCase();
    let melhor = null, pontos = 0;
    for (const [dor, re] of Object.entries(PISTAS)) {
      const n = (t.match(re) || []).length;
      if (n > pontos) { melhor = dor; pontos = n; }
    }
    return melhor;
  }

  /* ---------- a regra ---------- */
  function recomendar({ dor, canal, fat, verba }) {
    const nivel = { 0: 0, 10: 1, 50: 2, 100: 3, 500: 4, mais: 5 }[fat];
    // franqueza: sem faturamento e sem verba, um plano mensal não se paga
    if ((nivel === 0 && verba !== "sim") || (nivel === 1 && verba === "nao")) return { tipo: "cedo", motivos: [] };
    let tipo = "ecom";
    if (nivel >= 5) tipo = "master";
    else if (nivel === 4) tipo = dor === "manual" || dor === "gestao" ? "master" : "performance";
    else if (nivel === 3) tipo = "performance";
    else if (nivel === 2 && verba === "sim" && (dor === "escala" || dor === "manual" || canal === "ambos")) tipo = "performance";

    const m = [];
    if (canal === "mkt") m.push("Hoje você depende do marketplace: o primeiro ganho é um canal próprio, com margem sua.");
    if (canal === "nada") m.push("Você está começando: loja, anúncio e criativo precisam nascer juntos.");
    if (dor === "loja" && (canal === "loja" || canal === "ambos")) m.push("A loja já existe: o trabalho é fazer ela converter.");
    if (dor === "vendas") m.push("Vender mais começa por oferta e criativo certos, antes de aumentar a verba.");
    if (dor === "gestao") m.push("Antes de investir mais, fica claro quanto sobra em cada venda.");
    if (dor === "manual") m.push(tipo === "ecom" ? "Automação entra quando a venda estiver rodando: primeiro a base." : "IA e automação entram para tirar o operacional da sua mão.");
    if (dor === "escala") m.push("O que já funciona vai para mais canais, com a conversão acompanhada de perto.");
    if (dor === "marketplace" && canal !== "mkt") m.push("A loja própria passa a puxar mais venda, e o marketplace pesa menos.");
    if (tipo === "master") m.push("Uma operação desse tamanho pede uma solução montada para ela, não um pacote.");
    else if (nivel >= 3) m.push("Com esse faturamento, o que destrava o crescimento é canal e conversão, não só anúncio.");
    if (verba === "pouca") m.push("Com verba curta, o foco é acertar criativo e oferta antes de aumentar o investimento.");
    if (verba === "nao") m.push("A verba de anúncio a gente define junto, para o plano se pagar.");
    return { tipo, motivos: [...new Set(m)].slice(0, 3) };
  }

  /* ---------- a mensagem que vai para o WhatsApp ---------- */
  const interesse = () => (CONTEXTOS[r.ctx] || ["Conversa pelo site"])[0];
  function mensagem() {
    const l = ["Olá, E-Company! Vim pelo site e conversei com o Consultor E."];
    if (r.nome) l.push(`*Nome:* ${r.nome}`);
    if (r.loja) l.push(`*Loja:* ${r.loja}`);
    l.push(`*Interesse:* ${interesse()}`);
    if (r.texto) l.push(`*Situação:* ${r.texto}`);
    else if (r.dor) l.push(`*Situação:* ${DORES[r.dor][0]}`);
    if (r.canal) l.push(`*Onde vendo:* ${CANAIS[r.canal]}`);
    if (r.fat) l.push(`*Faturamento mensal:* ${FATS[r.fat]}`);
    if (r.verba) l.push(`*Verba de anúncio:* ${VERBAS[r.verba]}`);
    if (r.tipo) l.push(`*Indicação do Consultor:* ${r.tipo === "cedo" ? "ainda não é a hora; quero uma orientação" : "plano " + PLANOS[r.tipo].nome}`);
    return l.join("\n");
  }
  const linkWhats = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

  /* ---------- a ficha ao lado (no celular: a barrinha de progresso) ---------- */
  function ficha(campo, valor) {
    const linha = tela.querySelector(`[data-f="${campo}"]`);
    if (!linha) return;
    linha.querySelector("dd").textContent = valor || "—";
    linha.classList.toggle("ok", !!valor);
    if (valor) {
      linha.classList.remove("pisca");
      void linha.offsetWidth;
      linha.classList.add("pisca");
    }
  }
  function progresso() {
    const n = ["dor", "canal", "fat", "verba", "tipo", "nome", "loja"].filter((k) => r[k] !== undefined).length;
    prog.style.setProperty("--p", (n / PASSOS).toFixed(3));
  }

  /* ---------- a conversa ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const espera = (ms) => new Promise((ok) => setTimeout(ok, reduzido.matches ? 0 : ms));
  const rolar = () => log.scrollTo({ top: log.scrollHeight, behavior: reduzido.matches ? "auto" : "smooth" });
  function msg(quem, conteudo, html = false) {
    const p = document.createElement(html ? "div" : "p");
    p.className = `co-msg ${quem}`;
    if (html) p.innerHTML = conteudo; // só textos nossos (o que a pessoa digita passa por esc())
    else p.textContent = conteudo;
    log.append(p);
    rolar();
    return p;
  }
  async function bot(html, pausa = 650) {
    const minha = rodada;
    const d = document.createElement("p");
    d.className = "co-msg bot co-digitando";
    d.setAttribute("aria-label", "Consultor E está digitando");
    d.innerHTML = "<i></i><i></i><i></i>";
    log.append(d);
    tela.classList.add("digitando");
    rolar();
    await espera(pausa);
    d.remove();
    tela.classList.remove("digitando");
    if (minha !== rodada) throw CANCELADO;
    const p = msg("bot", html, true);
    if (html.trimStart().startsWith('<div class="co-res')) p.className = "co-cartao"; // cartão sem balão
  }
  const seguro = (fn) => (...a) => Promise.resolve(fn(...a)).catch((e) => { if (e !== CANCELADO) throw e; });
  const focar = (el) => { if (el && !toque.matches) el.focus({ preventScroll: true }); };

  function chips(opcoes, escolher, leve = []) {
    const minha = rodada;
    const botoes = opcoes.map(([k, rotulo], i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "co-chip" + (leve.includes(k) ? " leve" : "");
      b.style.setProperty("--i", i);
      b.textContent = rotulo;
      b.addEventListener("click", () => {
        if (minha !== rodada) return;
        resp.replaceChildren();
        msg("eu", rotulo);
        seguro(escolher)(k);
      });
      return b;
    });
    resp.replaceChildren(...botoes);
    rolar(); // a área de respostas cresce: a última mensagem continua à vista
    focar(botoes[0]);
  }

  // campo de texto: "longo" (a situação) ou curto (nome, loja), com atalhos opcionais
  function campo({ id, rotulo, dica, max = 280, longo = true, atalhos = [] }, aoEnviar) {
    const minha = rodada;
    const f = document.createElement("form");
    f.className = "co-campo";
    f.innerHTML =
      `<label class="sr" for="${id}">${rotulo}</label>` +
      (longo
        ? `<textarea id="${id}" rows="1" maxlength="${max}" placeholder="${dica}"></textarea>`
        : `<input id="${id}" type="text" maxlength="${max}" autocomplete="off" placeholder="${dica}">`) +
      '<button class="co-enviar" type="submit" aria-label="Enviar"><svg class="icon" aria-hidden="true"><use href="#i-send"/></svg></button>';
    const t = f.querySelector(longo ? "textarea" : "input");
    if (longo) {
      t.addEventListener("input", () => {
        t.style.height = "auto";
        t.style.height = Math.min(t.scrollHeight + 2, 120) + "px";
      });
      t.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          f.requestSubmit();
        }
      });
    }
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (minha !== rodada) return;
      const v = t.value.trim().replace(/\s+/g, " ");
      if (!v) return t.focus();
      resp.replaceChildren();
      msg("eu", v);
      seguro(aoEnviar)(v);
    });
    const extras = atalhos.map(([k, txt]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "co-chip leve";
      b.textContent = txt;
      b.addEventListener("click", () => {
        if (minha !== rodada) return;
        resp.replaceChildren();
        msg("eu", txt);
        seguro(aoEnviar)(null, k);
      });
      return b;
    });
    resp.replaceChildren(f, ...extras);
    rolar();
    focar(t);
  }

  async function iniciar(ctx) {
    rodada++;
    r = { ctx };
    log.replaceChildren();
    resp.replaceChildren();
    reini.hidden = true;
    tela.querySelectorAll("[data-f]").forEach((l) => ficha(l.dataset.f, ""));
    ficha("interesse", CONTEXTOS[ctx] ? interesse() : "");
    progresso();
    tela.classList.remove("fechando");
    await espera(380); // a tela termina de abrir
    await bot("Oi! Eu sou o Consultor E, o assistente da E&#8209;Company.", 450);
    if (CONTEXTOS[ctx]) await bot(CONTEXTOS[ctx][1], 650);
    await bot("Me conta: hoje você tem loja? <b>Como a E&#8209;Company pode ajudar o seu negócio?</b>", 800);
    perguntaAberta();
  }

  function perguntaAberta() {
    const curto = matchMedia("(max-width: 600px)").matches;
    campo({ id: "co-txt", rotulo: "Como a E-Company pode ajudar o seu negócio?", dica: curto ? "Conte em uma frase" : "Ex.: vendo só na Shopee e a taxa come a minha margem", atalhos: [["lista", "Prefiro escolher numa lista"]] }, (t, k) => {
      if (k === "lista") return perguntaDor("Sem problema. Qual destes chega mais perto?");
      r.texto = t;
      return analisarTexto(t);
    });
  }

  async function analisarTexto(t) {
    const dor = detectar(t);
    if (!dor) return perguntaDor("Não peguei bem. Qual destes chega mais perto?");
    await bot(`Entendi. O ponto principal é <b>${DORES[dor][1]}</b>. É isso?`, 900);
    chips([["sim", "Isso mesmo"], ["nao", "Não, é outra coisa"]], (k) => {
      if (k === "sim") return guardarDor(dor);
      return perguntaDor("Certo. Qual destes chega mais perto?");
    });
  }

  async function perguntaDor(frase) {
    await bot(frase, 600);
    chips(Object.entries(DORES).map(([k, v]) => [k, v[0]]), (k) => guardarDor(k));
  }

  function guardarDor(dor) {
    r.dor = dor;
    ficha("situacao", DORES[dor][0]);
    progresso();
    return perguntaCanal();
  }

  async function perguntaCanal() {
    await bot("Onde você vende hoje?", 650);
    chips(Object.entries(CANAIS), (k) => {
      r.canal = k;
      ficha("canal", CANAIS[k]);
      progresso();
      return perguntaFat();
    });
  }

  async function perguntaFat() {
    await bot("E quanto a operação fatura por mês, mais ou menos?", 650);
    chips(Object.entries(FATS), (k) => {
      r.fat = k;
      ficha("fat", FATS[k]);
      progresso();
      return perguntaVerba();
    });
  }

  async function perguntaVerba() {
    await bot("Última: você tem verba para anúncio todo mês?", 650);
    chips(Object.entries(VERBAS), (k) => {
      r.verba = k;
      ficha("verba", VERBAS[k]);
      progresso();
      return resultado();
    });
  }

  const SETA = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const CHECK = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';

  async function resultado() {
    const { tipo, motivos } = recomendar(r);
    r.tipo = tipo;
    progresso();
    window.ecMedir?.("consultor_resultado", { plano: tipo, dor: r.dor, canal: r.canal, origem: r.ctx });
    if (tipo === "cedo") {
      ficha("plano", "Ainda não é a hora");
      await bot("Vou ser direto com você.", 900);
      await bot(
        `<div class="co-res nao-e-hora">
          <small>Recomendação honesta</small>
          <h4>Ainda não é a hora.</h4>
          <p class="co-preco">Hoje, um plano mensal dificilmente se pagaria. Antes de contratar:</p>
          <ul>
            <li>${CHECK}Valide o produto com venda real, mesmo que pequena.</li>
            <li>${CHECK}Separe uma verba fixa para anúncio todo mês.</li>
            <li>${CHECK}Quando a loja estiver rodando, refaça este teste.</li>
          </ul>
        </div>`,
        500
      );
      await bot("Se quiser, um especialista te orienta mesmo assim pelo WhatsApp.", 700);
      chips([["sim", "Quero uma orientação"], ["nao", "Agora não"]], async (k) => {
        if (k === "sim") return perguntaNome();
        await bot("Tudo bem. Quando a loja estiver rodando, refaça este teste: a resposta muda.", 600);
        fim(["whats", "Mudei de ideia: quero a orientação"]);
      });
    } else {
      const p = PLANOS[tipo];
      ficha("plano", "Plano " + p.nome);
      await bot("Pronto. Pelo que você me contou, este é o plano que faz sentido agora:", 1000);
      await bot(
        `<div class="co-res">
          <small>Para o momento da sua loja</small>
          <h4>Plano ${p.nome}</h4>
          <p class="co-preco">${p.preco}</p>
          <ul>${motivos.map((t) => `<li>${CHECK}${t}</li>`).join("")}</ul>
        </div>`,
        500
      );
      await bot("Quer que um especialista continue com você no WhatsApp? Ele já recebe esta ficha.", 800);
      chips([["sim", "Quero, vamos lá"], ["nao", "Agora não"]], async (k) => {
        if (k === "sim") return perguntaNome();
        await bot("Tudo bem. A ficha fica aqui enquanto esta página estiver aberta.", 600);
        fim(["whats", "Mudei de ideia: quero falar"]);
      });
    }
  }

  async function perguntaNome() {
    await bot("Para o especialista já chegar sabendo do seu caso: <b>qual é o seu nome?</b>", 700);
    campo({ id: "co-nome", rotulo: "Seu nome", dica: "Seu nome", max: 60, longo: false }, (nome) => {
      r.nome = nome;
      progresso();
      return perguntaLoja();
    });
  }

  async function perguntaLoja() {
    await bot(`Prazer, ${esc(r.nome.split(" ")[0])}. E a sua loja: <b>nome ou @ do Instagram?</b>`, 700);
    campo({ id: "co-loja", rotulo: "Nome da loja ou @ do Instagram", dica: "Ex.: Loja Aurora ou @lojaaurora", max: 80, longo: false, atalhos: [["sem", "Ainda não tenho loja"]] }, (loja, k) => {
      r.loja = k === "sem" ? "ainda não tenho loja" : loja;
      progresso();
      return enviar();
    });
  }

  async function enviar() {
    await bot("Pronto. A sua ficha está montada:", 700);
    await bot(
      `<div class="co-res co-envio">
        <small>Próximo passo</small>
        <h4>Continue no WhatsApp.</h4>
        <p class="co-preco">A mensagem abre pronta. Você revisa e envia.</p>
        <div class="co-acoes"><a class="cta" href="${linkWhats(mensagem())}" data-lead>Continuar no WhatsApp ${SETA}</a></div>
      </div>`,
      500
    );
    fim();
  }

  function fim(extra) {
    reini.hidden = false;
    const op = [["de-novo", "Refazer o teste"]];
    if (extra) op.unshift(extra);
    chips(op, (k) => {
      if (k === "whats") return perguntaNome();
      return iniciar(r.ctx);
    }, ["de-novo"]);
  }

  // "Continuar no WhatsApp": a cortina se fecha sobre a conversa, o E aparece
  // no meio e o WhatsApp abre nesta mesma aba (no celular, abre o aplicativo).
  log.addEventListener("click", (e) => {
    const lead = e.target.closest("[data-lead]");
    if (!lead || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    if (tela.classList.contains("fechando")) return;
    window.ecMedir?.("generate_lead", { plano: r.tipo || "nao-sei", origem: "consultor-" + (r.ctx || "site") });
    const ir = () => location.assign(lead.href);
    if (reduzido.matches) return ir();
    tela.classList.add("fechando");
    setTimeout(ir, 1650);
  });
  // ao voltar do WhatsApp (botão voltar), a cortina abre de novo
  addEventListener("pageshow", () => tela.classList.remove("fechando"));
  reini.addEventListener("click", () => seguro(iniciar)(r.ctx));

  // telas.js avisa quando a tela abre e de qual botão a pessoa veio.
  // Mesma origem: a conversa continua de onde parou. Outra origem: recomeça.
  document.addEventListener("e:consultor", (e) => {
    const ctx = e.detail?.ctx || "site";
    if (rodada && (r.ctx === ctx || ctx === "link")) return;
    seguro(iniciar)(ctx);
  });
})();
