/* E-Company — seção "Clientes" (#avaliacoes do index.html).

   O QUE JÁ ESTÁ NO SITE
   Os 4 depoimentos de clientes ficam escritos direto no index.html (cartões
   .av-dep). Vieram do site oficial e foram confirmados como reais e
   autorizados pelo Guilherme em 21/12/2026. Eles NÃO são avaliações do Google
   e o cartão nunca diz "via Google".

   O QUE PREENCHER AQUI, DEPOIS QUE O GOOGLE VERIFICAR O PERFIL
   1. "perfil": o link do perfil da E-Company no Google.
      No celular: abra o perfil no Google > Compartilhar > copiar link.
   2. "avaliar": o link para escrever avaliação
      (Perfil da Empresa no Google > "Pedir avaliações" > copiar link).
   3. "nota" e "total": o que o Google mostra (ex.: 4.9 e 37).
   4. "itens": avaliações REAIS do Google, do jeito que o cliente escreveu.
      Use o nome como aparece no Google (pode abreviar o sobrenome).
   Sem link, os botões do Google não aparecem (nada de botão quebrado).
   No computador local, ?av=novo mostra como fica o convite do Google sozinho.
   Nunca escreva avaliação ou depoimento inventado. */
window.EC_AVALIACOES = {
  perfil: "", // [PENDENTE: depois da verificação] ex.: "https://g.page/r/XXXXXXXX"
  avaliar: "", // [PENDENTE: depois da verificação] ex.: "https://g.page/r/XXXXXXXX/review"
  nota: null, // ex.: 4.9
  total: null, // ex.: 37
  itens: [
    // { nome: "Maria S.", estrelas: 5, quando: "há 2 meses", texto: "Texto da avaliação, como está no Google." },
  ],
};

(() => {
  const sec = document.getElementById("avaliacoes");
  const dados = window.EC_AVALIACOES;
  if (!sec || !dados) return;
  const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const verNovo = local && /[?&]av=novo\b/.test(location.search);
  const estrelas = (n) => "★★★★★".slice(0, Math.round(n)) + "☆☆☆☆☆".slice(0, 5 - Math.round(n));

  // cartão de avaliação do Google (estrelas + "via Google")
  const cartaoGoogle = (i) => {
    const li = document.createElement("li");
    li.className = "av-card av-gg";
    const n = Math.max(1, Math.min(5, Number(i.estrelas) || 5));
    li.innerHTML = `<p class="av-est" aria-label="${n} de 5 estrelas">${estrelas(n)}</p><blockquote></blockquote><footer><b></b><span></span></footer>`;
    li.querySelector("blockquote").textContent = i.texto;
    li.querySelector("b").textContent = i.nome || "Cliente";
    li.querySelector("span").textContent = [i.quando, "via Google"].filter(Boolean).join(" · ");
    return li;
  };

  const google = verNovo ? [] : (dados.itens || []).filter((i) => i && i.texto).map(cartaoGoogle);
  const depoimentos = [...sec.querySelectorAll(".av-dep")].sort((a, b) => (+a.dataset.n || 99) - (+b.dataset.n || 99));
  if (verNovo) depoimentos.forEach((d) => d.remove());
  const cartoes = [...google, ...(verNovo ? [] : depoimentos)];
  const novo = !cartoes.length && (verNovo || !!(dados.perfil || dados.avaliar));
  if (!cartoes.length && !novo) { sec.hidden = true; return; }

  // cartão do Google: nota, se houver
  const nota = sec.querySelector(".av-nota");
  const est = sec.querySelector(".av-estrelas");
  const total = sec.querySelector(".av-total");
  if (typeof dados.nota === "number") {
    nota.textContent = dados.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    est.textContent = estrelas(dados.nota);
    total.textContent = typeof dados.total === "number" ? `${dados.total} avaliações no Google` : "Avaliações no Google";
  }
  // botões do Google: só com link de verdade
  for (const [chave, link] of [["perfil", dados.perfil], ["avaliar", dados.avaliar]]) {
    const a = sec.querySelector(`[data-av="${chave}"]`);
    if (!a) continue;
    if (link) a.href = link;
    else if (!verNovo) a.remove();
  }
  // os botões ficam escondidos no HTML (sem JavaScript não há link quebrado)
  const acoes = sec.querySelector(".av-acoes");
  if (acoes) acoes.hidden = !acoes.children.length;

  if (novo) {
    // perfil no Google sem nenhum cartão: só o convite, sem parede vazia
    sec.classList.add("av-novo");
    sec.querySelector("#av-t").innerHTML = '<span class="ln"><span>Já é cliente?</span></span><span class="ln accent"><span>Conte no Google.</span></span>';
    sec.querySelector(".av-rolo")?.remove();
    sec.querySelector(".av-lead")?.remove();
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

  // parede de cartões: duas colunas que sobem devagar (uma só no celular),
  // com uma cópia escondida de cada cartão para o laço não ter emenda
  const cols = [...sec.querySelectorAll(".av-col")];
  const celular = matchMedia("(max-width: 760px)");
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const montar = () => {
    cols.forEach((ul) => ul.replaceChildren());
    const usadas = celular.matches ? cols.slice(0, 1) : cols;
    cartoes.forEach((li, j) => usadas[j % usadas.length].append(li));
    const rolar = !parado && cartoes.length > 2;
    if (rolar) usadas.forEach((ul) => [...ul.children].forEach((li) => {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      ul.append(c);
    }));
    cols.forEach((ul) => { ul.style.display = ul.children.length ? "" : "none"; });
    sec.classList.toggle("av-rola", rolar);
  };
  montar();
  celular.addEventListener?.("change", montar);
})();
