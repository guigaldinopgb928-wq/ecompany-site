/* E-Company — avaliações do Google (seção #avaliacoes do index.html).

   COMO PREENCHER (sem mexer em mais nada):
   1. "perfil": o link do perfil da E-Company no Google (Google Meu Negócio).
      No celular: abra o perfil no Google > Compartilhar > copiar link.
   2. "avaliar": o link para escrever avaliação (Perfil da empresa no Google >
      "Pedir avaliações" > copiar link).
   3. "nota" e "total": o que o Google mostra (ex.: 4.9 e 37).
   4. "itens": copie as avaliações REAIS, do jeito que o cliente escreveu.
      Use o nome como aparece no Google (pode abreviar o sobrenome).

   Sem "perfil" e sem "itens", a seção NÃO aparece no site publicado.
   Com "perfil" e ainda sem avaliação (perfil novo), aparece só o convite
   honesto: "Já é cliente? Conte no Google." com os botões do Google.
   No computador local (localhost) aparecem cartões de EXEMPLO, só para ver o
   desenho (para ver o convite: endereço com ?av=novo).
   Nunca escreva avaliação inventada aqui. */
window.EC_AVALIACOES = {
  perfil: "", // [PENDENTE] ex.: "https://g.page/r/XXXXXXXX"
  avaliar: "", // [PENDENTE] ex.: "https://g.page/r/XXXXXXXX/review"
  nota: null, // [PENDENTE] ex.: 4.9
  total: null, // [PENDENTE] ex.: 37
  itens: [
    // { nome: "Maria S.", estrelas: 5, quando: "há 2 meses", texto: "Texto da avaliação, como está no Google." },
  ],
};

(() => {
  const sec = document.getElementById("avaliacoes");
  const dados = window.EC_AVALIACOES;
  if (!sec || !dados) return;
  const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const EXEMPLOS = [
    { nome: "Nome do cliente", estrelas: 5, quando: "Exemplo", texto: "Aqui entra uma avaliação real do Google, com as palavras do cliente." },
    { nome: "Nome do cliente", estrelas: 5, quando: "Exemplo", texto: "Avaliações curtas funcionam bem. As longas ficam inteiras, sem corte." },
    { nome: "Nome do cliente", estrelas: 5, quando: "Exemplo", texto: "Cole aqui o que o cliente escreveu sobre o atendimento, a loja ou os resultados." },
    { nome: "Nome do cliente", estrelas: 5, quando: "Exemplo", texto: "Quanto mais avaliações reais, mais forte fica esta parede." },
  ];
  const reais = (dados.itens || []).filter((i) => i && i.texto);
  const verNovo = local && /[?&]av=novo\b/.test(location.search);
  const novo = !reais.length && (verNovo || (!local && !!(dados.perfil || dados.avaliar)));
  const itens = reais.length ? reais : local && !verNovo ? EXEMPLOS : [];
  if (!itens.length && !novo) return; // sem perfil e sem avaliação real: a seção fica escondida
  const exemplo = !reais.length && !novo;
  sec.hidden = false;
  sec.classList.toggle("av-exemplo", exemplo);
  if (novo) {
    // perfil novo, ainda sem avaliação: nada de parede vazia, só o convite
    sec.classList.add("av-novo");
    sec.querySelector("#av-t").innerHTML = '<span class="ln"><span>Já é cliente?</span></span><span class="ln accent"><span>Conte no Google.</span></span>';
    sec.querySelector(".av-rolo")?.remove();
    sec.querySelector(".av-aviso")?.remove();
  }

  const estrelas = (n) => "★★★★★".slice(0, Math.round(n)) + "☆☆☆☆☆".slice(0, 5 - Math.round(n));
  // placar
  const nota = sec.querySelector(".av-nota");
  const est = sec.querySelector(".av-estrelas");
  const total = sec.querySelector(".av-total");
  if (typeof dados.nota === "number") {
    nota.textContent = dados.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    est.textContent = estrelas(dados.nota);
    total.textContent = typeof dados.total === "number" ? `${dados.total} avaliações no Google` : "Avaliações no Google";
  } else {
    nota.textContent = "Google";
    est.textContent = "";
    if (novo) total.textContent = "Perfil da E‑Company no Google";
  }
  // links
  for (const [chave, link] of [["perfil", dados.perfil], ["avaliar", dados.avaliar]]) {
    const a = sec.querySelector(`[data-av="${chave}"]`);
    if (!a) continue;
    if (link) a.href = link;
    else if (!verNovo) a.remove();
  }
  if (novo) {
    const txt = document.createElement("p");
    txt.className = "av-novo-txt";
    txt.textContent = "O perfil da E‑Company no Google é novo. Se a gente já trabalhou junto, conte como foi: é a sua palavra que ajuda o próximo lojista a decidir.";
    sec.querySelector(".av-google")?.after(txt);
    const av = sec.querySelector('[data-av="avaliar"]');
    const pf = sec.querySelector('[data-av="perfil"]');
    if (av) { av.textContent = "Avaliar a E‑Company no Google"; av.className = "cta cta-sm"; }
    if (pf && av) { pf.textContent = "Ver o perfil"; pf.className = "av-link"; }
    return;
  }

  // cartões em duas colunas que sobem devagar (cópia escondida para o laço)
  const cartao = (i, copia) => {
    const li = document.createElement("li");
    li.className = "av-card";
    if (copia) li.setAttribute("aria-hidden", "true");
    const n = Math.max(1, Math.min(5, Number(i.estrelas) || 5));
    li.innerHTML = `<p class="av-est" aria-label="${n} de 5 estrelas">${estrelas(n)}</p><blockquote></blockquote><footer><b></b><span></span></footer>`;
    li.querySelector("blockquote").textContent = i.texto;
    li.querySelector("b").textContent = i.nome || "Cliente";
    li.querySelector("span").textContent = [i.quando, "via Google"].filter(Boolean).join(" · ");
    return li;
  };
  const cols = [...sec.querySelectorAll(".av-col")];
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  cols.forEach((ul, k) => {
    const meus = itens.filter((_, j) => j % 2 === k);
    if (!meus.length) return ul.remove();
    meus.forEach((i) => ul.append(cartao(i)));
    if (!parado && itens.length > 2) meus.forEach((i) => ul.append(cartao(i, true)));
  });
  sec.classList.toggle("av-rola", !parado && itens.length > 2);
})();
