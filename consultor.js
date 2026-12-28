/* E-Company — Consultor E (tela #tela-consultor, aberta por telas.js).
   Uma conversa que ouve a pessoa, na ordem que a E-Company definiu: nome, @ pessoal, @ da empresa,
   ramo, como podemos ajudar, faixa de faturamento, mês passado, gargalos, o que tira o sono e
   o papel na empresa. No fim, agradece e monta UMA mensagem organizada para o WhatsApp.
   - Começa sabendo de onde a pessoa veio (o botão que ela apertou).
   - Roda inteiro no navegador: nada é enviado nem guardado. A mensagem só sai quando a pessoa
     toca em "Enviar pelo WhatsApp" e envia lá.
   - As perguntas seguem um roteiro fixo (não é IA).
   - No fim, uma cortina se fecha e o WhatsApp abre com a mensagem. */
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
    "topo-tech": ["Automatizar o negócio (tecnologia e IA)", "Vi que você quer automatizar o seu negócio."],
    "topo-lojas": ["Loja própria vendendo", "Vi que você quer a sua loja vendendo."],
    "topo-gestao": ["Gestão e controle da operação", "Vi que você quer a operação no controle: margem, estoque e caixa."],
    sistemas: ["Sistema próprio (CRM, loja, estoque)", "Vi que você quer ver os nossos sistemas. A demonstração é ao vivo, com um especialista."],
    "projeto-ao-vivo": ["Ver um projeto ao vivo", "Esse projeto não tem link aberto: o especialista mostra ao vivo, na conversa."],
    relatorio: ["Relatório semanal e gestão", "Vi que você quer ver o nosso relatório. Os números de cada cliente são dele: o especialista mostra um exemplo ao vivo, na conversa."],
    solucoes: ["Plano para o negócio", "Vi que você quer um plano para o seu negócio."],
    "plano-ecom": ["Plano Ecom", "Vi que você se interessou pelo plano <b>Ecom</b>."],
    "plano-performance": ["Plano Performance", "Vi que você se interessou pelo plano <b>Performance</b>."],
    "plano-master": ["Plano AI Master", "Vi que você se interessou pelo <b>AI Master</b>."],
    planos: ["Descobrir o plano certo", "Para indicar o plano certo, o especialista precisa entender a sua operação."],
    "para-ecommerce": ["Tenho um e-commerce e quero escalar", "Vi que você tem um <b>e&#8209;commerce</b> e quer escalar."],
    "para-saas": ["Tenho um SaaS e quero escalar", "Vi que você tem um <b>SaaS</b> e quer escalar."],
    "para-servicos": ["Tenho uma empresa de serviço e quero escalar", "Vi que você tem uma <b>empresa de serviço</b> e quer escalar."],
    cenarios: ["Descobrir o plano certo", "Para mostrar o caminho certo, preciso entender a sua operação."],
    especialista: ["Falar com um especialista", "Antes de te passar para um especialista, preciso entender a sua operação."],
    portfolio: ["Loja ou site como os do portfólio", "Vi que você olhou os nossos projetos."],
  };

  /* ---------- opções ---------- */
  const RAMOS = ["Moda e acessórios", "Beleza e saúde", "Alimentação", "Casa e decoração", "Eletrônicos", "Serviços", "SaaS (software)"];
  const RAMOS_SAAS = ["Gestão e finanças", "Vendas e marketing", "Educação", "Saúde", "Inteligência artificial"];
  const RAMOS_SERVICO = ["Imóveis", "Construção", "Pintura e reforma", "Saúde e estética", "Alimentação", "Loja física"];
  const FATS = ["Ainda não faturo", "Até R$ 10 mil", "R$ 10 mil a 15 mil", "R$ 15 mil a 20 mil", "R$ 20 mil a 30 mil", "R$ 30 mil a 50 mil", "R$ 50 mil a 100 mil", "R$ 100 mil a 500 mil", "Acima de R$ 500 mil"];
  const GARGALOS = ["Vendo pouco", "Anúncio caro ou sem retorno", "Dependo do marketplace", "A loja não converte", "Atendimento demorado", "Estoque e entrega", "Não sei quanto sobra", "Equipe", "Tudo depende de mim"];
  const GARGALOS_SAAS = ["Poucos clientes novos", "Testam e não assinam", "Cliente cancela cedo", "Anúncio caro ou sem retorno", "Atendimento demorado", "Não sei quanto custa cada cliente", "Equipe", "Tudo depende de mim"];
  const GARGALOS_SERVICO = ["Poucos orçamentos", "Dependo de indicação", "Anúncio caro ou sem retorno", "Faço orçamento e não fecho", "Atendimento demorado", "Não sei quanto sobra", "Equipe", "Tudo depende de mim"];
  const TRAVAS = ["Dinheiro para começar", "Não sei por onde começar", "Escolher o produto", "Achar fornecedor", "Criar a loja", "Falta de tempo", "Medo de errar"];
  const PAPEIS = ["Dono(a) ou sócio(a)", "CEO", "CFO", "Diretor(a)", "Gerente", "Outro"];
  const PASSOS = 10;

  // as sugestões mudam com o tipo de negócio (o botão "Para quem é" ou o ramo que a pessoa disse)
  const eSaas = () => r.ctx === "para-saas" || /\bsaas\b|software/i.test(r.ramo || "");
  const eServico = () => r.ctx === "para-servicos" || /^servi[cç]os?$/i.test(r.ramo || "");

  /* ---------- arrumar o que a pessoa digita ---------- */
  const NAO_TEM = /^(n[aã]o|sem|nenhum)\b/i;
  // "instagram.com/loja", "loja" ou "@loja" -> "@loja"; se não parecer um @, devolve null
  function arroba(v) {
    const t = v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "").replace(/^@\s*/, "").trim();
    return /^[\w.]{1,30}$/.test(t) ? "@" + t.toLowerCase() : null;
  }
  // "18500" ou "18.500,00" -> "R$ 18.500"; "18 mil" fica como a pessoa escreveu
  function dinheiro(v) {
    const t = v.replace(/^r\$/i, "").replace(/\s/g, "");
    if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(t)) return v;
    const n = Number(t.replace(/\./g, "").replace(",", "."));
    return n < 1000 ? v : "R$ " + n.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
  }
  // "mariana de souza" -> "Mariana de Souza"; quem já usou maiúscula fica como escreveu
  const nomeProprio = (v) => (v !== v.toLowerCase() ? v : v.replace(/(^|\s)(?!(?:d[aeo]s?|e)\s)\S/g, (c) => c.toUpperCase()));
  const primeiro = (nome) => nome.split(" ")[0];

  /* ---------- a mensagem que vai para o WhatsApp ---------- */
  const interesse = () => (CONTEXTOS[r.ctx] || [""])[0];
  function mensagem() {
    const bloco = (titulo, linhas) => { const l = linhas.filter(Boolean); return l.length ? `*${titulo}*\n${l.join("\n")}` : ""; };
    return [
      "Olá, E-Company! Conversei com o Consultor E no site e quero falar com vocês.",
      bloco("QUEM SOU", [
        `Nome: ${r.nome}`,
        r.papel && `Papel na empresa: ${r.papel}`,
        r.igPessoal && `Instagram pessoal: ${r.igPessoal}`,
      ]),
      bloco("A EMPRESA", [
        r.empresa && `Nome: ${r.empresa}`,
        r.igEmpresa && `Instagram: ${r.igEmpresa}`,
        r.ramo && `Ramo: ${r.ramo}`,
      ]),
      bloco("FATURAMENTO", [r.fat && `Média por mês: ${r.fat}`, r.mesPassado && `Mês passado: ${r.mesPassado}`]),
      bloco("COMO A E-COMPANY PODE ME AJUDAR", [r.ajuda]),
      bloco(r.semEmpresa ? "O QUE ME TRAVA PARA COMEÇAR" : "MAIORES GARGALOS HOJE", [r.gargalos]),
      bloco("O QUE MAIS ME PREOCUPA", [r.preocupa]),
      interesse() && `_Cheguei por: ${interesse()}_`,
      "Fico no aguardo do contato de vocês.",
    ].filter(Boolean).join("\n\n");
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
  const passo = (n) => prog.style.setProperty("--p", (n / PASSOS).toFixed(3));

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
  function botao(texto, classe, ao) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = texto;
    b.addEventListener("click", ao);
    return b;
  }
  // cada pergunta espera a resposta; se a conversa recomeçar, a pergunta antiga não responde mais
  const esperarResposta = (montar) => new Promise((ok) => {
    const minha = rodada;
    montar((valor, dito) => {
      if (minha !== rodada) return;
      resp.replaceChildren();
      msg("eu", dito);
      ok(valor);
    });
    rolar(); // a área de respostas cresce: a última mensagem continua à vista
  });

  // uma escolha
  const chips = (opcoes) => esperarResposta((pronto) => {
    const bs = opcoes.map((o, i) => {
      const b = botao(o, "co-chip", () => pronto(o, o));
      b.style.setProperty("--i", i);
      return b;
    });
    resp.replaceChildren(...bs);
    focar(bs[0]);
  });

  // várias escolhas
  const lista = (opcoes) => esperarResposta((pronto) => {
    const bs = opcoes.map((o, i) => {
      const b = botao(o, "co-chip", () => {
        b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
        seguir.disabled = !marcados().length;
      });
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--i", i);
      return b;
    });
    const marcados = () => bs.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent);
    const seguir = botao("Continuar", "co-seguir", () => pronto(marcados().join("; "), marcados().join(", ")));
    seguir.disabled = true;
    resp.replaceChildren(...bs, seguir);
    focar(bs[0]);
  });

  // resposta escrita: "longo" (relato) ou curta; "atalhos" são respostas prontas; "pular" devolve null
  const escrever = ({ rotulo, dica, max = 80, longo = false, atalhos = [], pular = [], completar = "off" }) => esperarResposta((pronto) => {
    const f = document.createElement("form");
    f.className = "co-campo" + (longo ? " longo" : "");
    const t = document.createElement(longo ? "textarea" : "input");
    if (longo) t.rows = 2;
    else t.type = "text";
    t.maxLength = max;
    t.placeholder = dica;
    t.autocomplete = completar;
    t.setAttribute("aria-label", rotulo);
    const env = document.createElement("button");
    env.type = "submit";
    env.className = "co-enviar";
    env.setAttribute("aria-label", "Enviar");
    env.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-send"/></svg>';
    f.append(t, env);
    if (longo) {
      t.addEventListener("input", () => {
        t.style.height = "auto";
        t.style.height = Math.min(t.scrollHeight + 2, 168) + "px";
      });
      // no computador, Enter envia; no celular, Enter pula linha (como no WhatsApp)
      t.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey && !toque.matches && !e.isComposing) {
          e.preventDefault();
          f.requestSubmit();
        }
      });
    }
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = t.value.trim().replace(/[^\S\n]+/g, " ").replace(/\n{2,}/g, "\n");
      if (!v) return t.focus();
      pronto(v, v);
    });
    const extras = [...atalhos.map((a) => botao(a, "co-chip", () => pronto(a, a))), ...pular.map((p) => botao(p, "co-chip leve", () => pronto(null, p)))];
    resp.replaceChildren(f, ...extras);
    focar(t);
  });

  // pede o @; se vier algo que não parece um @, confere uma vez e aceita o que a pessoa disser
  async function pedirArroba(rotulo, semConta) {
    const op = { rotulo, dica: "@usuario", max: 90, pular: [semConta] };
    let v = await escrever(op);
    if (v === null || NAO_TEM.test(v)) return null;
    if (arroba(v)) return arroba(v);
    await bot("Esse @ não parece completo. Confere para mim? É o nome de usuário, sem espaço.", 600);
    v = await escrever(op);
    if (v === null || NAO_TEM.test(v)) return null;
    return arroba(v) || v;
  }

  async function iniciar(ctx) {
    rodada++;
    r = { ctx };
    log.replaceChildren();
    resp.replaceChildren();
    reini.hidden = true;
    tela.querySelectorAll("[data-f]").forEach((l) => ficha(l.dataset.f, ""));
    passo(0);
    tela.classList.remove("fechando");
    await espera(380); // a tela termina de abrir

    await bot("Oi! Eu sou o Consultor E, o assistente da E&#8209;Company.", 450);
    if (CONTEXTOS[ctx]) await bot(CONTEXTOS[ctx][1], 650);
    await bot("São umas dez perguntas curtas. Para começar: <b>qual é o seu nome?</b>", 750);
    r.nome = nomeProprio(await escrever({ rotulo: "Seu nome", dica: "Seu nome", max: 60, completar: "name" }));
    ficha("nome", r.nome);
    passo(1);

    await bot(`Prazer, ${esc(primeiro(r.nome))}. <b>Qual é o seu Instagram?</b> O pessoal, para a gente saber com quem está falando.`, 750);
    r.igPessoal = await pedirArroba("Seu Instagram pessoal", "Não uso Instagram");
    passo(2);

    await bot("<b>E o Instagram da empresa?</b>", 600);
    r.igEmpresa = await pedirArroba("Instagram da empresa", "A empresa não tem Instagram");
    if (!r.igEmpresa) {
      await bot("Sem problema. <b>Qual é o nome da empresa?</b>", 600);
      r.empresa = await escrever({ rotulo: "Nome da empresa", dica: "Nome da empresa", completar: "organization", pular: ["Ainda não abri a empresa"] });
      r.semEmpresa = r.empresa === null;
    }
    ficha("empresa", r.igEmpresa || r.empresa || "Ainda vai abrir");
    passo(3);

    await bot(r.semEmpresa ? "Entendi, você está no começo. <b>Em qual ramo você quer entrar?</b>" : "<b>Qual é o ramo da empresa?</b>", 650);
    r.ramo = await escrever({ rotulo: "Ramo da empresa", dica: "Escreva ou escolha abaixo", atalhos: eSaas() ? RAMOS_SAAS : eServico() ? RAMOS_SERVICO : RAMOS });
    ficha("ramo", r.ramo);
    passo(4);

    await bot("Certo. <b>Como você acha que a E&#8209;Company pode te ajudar?</b>", 700);
    r.ajuda = await escrever({ rotulo: "Como a E-Company pode ajudar", dica: "Conte com as suas palavras", max: 500, longo: true });
    ficha("ajuda", r.ajuda);
    passo(5);

    if (r.semEmpresa) {
      r.fat = FATS[0];
    } else {
      await bot("Agora os números, para a conversa já começar no tamanho certo. <b>Quanto a empresa fatura por mês, mais ou menos?</b>", 850);
      r.fat = await chips(FATS);
      passo(6);
      if (r.fat !== FATS[0]) {
        await bot("Sendo mais específico: <b>quanto faturou no mês passado?</b>", 650);
        const v = await escrever({ rotulo: "Faturamento do mês passado", dica: "Ex.: R$ 18.500", max: 40, pular: ["Prefiro não dizer"] });
        r.mesPassado = v && dinheiro(v);
      }
    }
    ficha("fat", r.mesPassado ? `${r.fat} · mês passado: ${r.mesPassado}` : r.fat);
    passo(7);

    const voz = toque.matches ? " Se for mais fácil, fale pelo microfone do teclado." : "";
    await bot((r.semEmpresa ? "Certo. <b>O que mais te trava para começar?</b>" : (r.mesPassado ? "Obrigado pela franqueza." : "Tudo bem.") + " <b>Quais são hoje os maiores gargalos da sua operação?</b>") + " Pode escrever à vontade." + voz, 850);
    r.gargalos = await escrever({ rotulo: "Maiores gargalos", dica: "O que trava, atrasa ou custa caro", max: 800, longo: true, pular: ["Prefiro escolher numa lista"] });
    if (r.gargalos === null) {
      await bot("Marque tudo o que pesa hoje:", 450);
      r.gargalos = await lista(r.semEmpresa ? TRAVAS : eSaas() ? GARGALOS_SAAS : eServico() ? GARGALOS_SERVICO : GARGALOS);
    }
    ficha("gargalos", r.gargalos);
    passo(8);

    await bot("Entendi. E no meio disso tudo, <b>o que mais te preocupa?</b> Aquilo que tira o seu sono e fica na cabeça o dia inteiro.", 950);
    r.preocupa = await escrever({ rotulo: "O que mais te preocupa", dica: "Pode falar sem filtro", max: 800, longo: true, pular: ["Prefiro contar na conversa"] });
    ficha("preocupa", r.preocupa || "Conta na conversa");
    passo(9);

    if (r.semEmpresa) {
      r.papel = "Vou abrir a empresa";
    } else {
      await bot(r.preocupa ? "Obrigado por contar. Vai junto, com as suas palavras." : "Combinado.", 750);
      await bot("Última pergunta: <b>qual é o seu papel na empresa?</b>", 650);
      r.papel = await chips(PAPEIS);
      if (r.papel === "Outro") r.papel = await escrever({ rotulo: "Seu papel na empresa", dica: "Ex.: responsável pelo marketing", max: 60 });
    }
    ficha("papel", r.papel);
    passo(10);
    r.pronto = true;
    window.ecMedir?.("consultor_concluido", { origem: r.ctx });

    await bot(`${esc(primeiro(r.nome))}, obrigado pela confiança. E <b>parabéns por ter procurado a gente</b>: olhar de frente para o que trava o negócio é o que faz ele andar.`, 1100);
    await bot(
      `<div class="co-res co-envio">
        <small>Falta um toque</small>
        <h4>Agora é com a gente.</h4>
        <p class="co-preco">Sua mensagem está escrita, com tudo o que você contou. Confira, ajuste o que quiser e envie.</p>
        <details class="co-ver"><summary>Ler a mensagem antes</summary><p>${esc(mensagem())}</p></details>
        <div class="co-acoes"><a class="cta" href="${linkWhats(mensagem())}" data-lead>Enviar pelo WhatsApp <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a></div>
      </div>`,
      600
    );
    reini.hidden = false;
  }

  // plano de interesse (só o rótulo do botão), para a medição
  const planoDoBotao = () => (/^plano-(\w+)$/.exec(r.ctx || "") || [])[1] || "nao-sei";

  // "Enviar pelo WhatsApp": a cortina se fecha sobre a conversa, o E aparece
  // no meio e o WhatsApp abre nesta mesma aba (no celular, abre o aplicativo).
  log.addEventListener("click", (e) => {
    const lead = e.target.closest("[data-lead]");
    if (!lead || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    if (tela.classList.contains("fechando")) return;
    window.ecMedir?.("generate_lead", { plano: planoDoBotao(), origem: "consultor-" + (r.ctx || "site") });
    const ir = () => location.assign(lead.href);
    if (reduzido.matches) return ir();
    tela.classList.add("fechando");
    setTimeout(ir, 1650);
  });
  // ao voltar do WhatsApp (botão voltar), a cortina abre de novo
  addEventListener("pageshow", () => tela.classList.remove("fechando"));
  reini.addEventListener("click", () => seguro(iniciar)(r.ctx));

  // telas.js avisa quando a tela abre e de qual botão a pessoa veio. Quem já começou a responder
  // continua de onde parou, mesmo vindo de outro botão: ninguém perde o que escreveu.
  document.addEventListener("e:consultor", (e) => {
    const ctx = e.detail?.ctx || "site";
    if (rodada && (r.ctx === ctx || ctx === "link" || r.nome)) return;
    seguro(iniciar)(ctx);
  });
})();
