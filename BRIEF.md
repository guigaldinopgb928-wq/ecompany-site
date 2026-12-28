# BRIEF — Site E-Company

**O que é:** site institucional da E-Company (marketing, tecnologia e gestão para
e-commerces), fiel à imagem e ao HTML de referência enviados e ao *master prompt* da
experiência E-Company. Cliente: **Guilherme Henrique, fundador** (por isso o aviso de
"site conceito" saiu do rodapé).

**Para quem:** donos e gestores de e-commerce que querem estrutura, tecnologia e
performance.

**Chamada única:** "Mais do que marketing. Um modelo completo de crescimento."

**A estrela:** o símbolo **E** da marca em **3D de verdade** (WebGL, `e3d.js`), feito a
partir do desenho oficial do logo (barras de cima e de baixo com a curva, barra do meio
reta), com bordas arredondadas, laca branca brilhante e reflexo azul nas bordas. Sem
ícones ao redor no hero.

**O que o E faz (movimento-assinatura):**
0. **Tela de entrada (~2,7 s, 1ª visita da sessão):** fundo azul escuro, feixes de luz em
   espiral convergem, as 3 barras chegam de longe e se encaixam no centro; clarão + anéis de
   luz + giro de 360°; "E-COMPANY / Marketing · Tecnologia · Gestão" e barra de carregamento;
   o portal abre a partir do E, que voa girando até o topo do site. Clique, toque, rolagem ou
   tecla pulam. Não aparece com "reduzir movimento", sem 3D ou com âncora na URL.
1. **Abertura no topo:** as 3 barras chegam voando do fundo, girando, e se encaixam.
2. **Flutua** o tempo todo (respira, inclina) e **segue o mouse** de leve.
3. **Giro de 360°** a cada troca Marketing / Tech / Gestão (v4: Gestão no lugar de Lojas), com as barras se abrindo no meio
   do giro. A cor do reflexo muda com o universo.
4. **Passada de luz:** de tempos em tempos um brilho corre pela superfície.
5. **Viagem:** ao rolar, o E sai do hero, dá uma volta e pousa ao lado de
   "Mais do que marketing" (seção 2), com sombra que aparece no pouso. **Também no
   celular** (v4). No toque, o E "olha em volta" sozinho no lugar de seguir o mouse.
6. **Planos:** um E pequeno entra girando em cada cartão; gira de novo ao passar o mouse
   (no celular, ao tocar).
7. **Fecho:** o E entra girando e acompanha o mouse.

**Jornada (cenas):**
1. Hero (3 universos: MARKETING, TECH, GESTÃO): palavra gigante atrás do E, fundo próprio
   (raios de luz / planos e circuitos / órbitas), trilhas de luz, abas, setas, pontos
   com troca automática a cada 7,5 s.
2. A E-Company (off-white): o E pousa; lista editorial de 7 serviços (número, nome, uma
   frase; no mouse, uma faixa azul entra da esquerda). Sem quadradinhos.
3. Números: +80 Mi · +250 novos e-commerces · 2 anos · 6 projetos (contagem animada).
4. Onde trava: 4 dores em letra grande; na rolagem, uma linha azul risca a dor e a
   resposta aparece ao lado (Lojas / Marketing / Gestão / Tech).
5. Manifesto (fundo escuro, presa por 1 tela): "Não somos agência de marketing..." com as
   palavras acendendo na rolagem e um E em contorno girando atrás.
6. Quem lidera: foto do Guilherme de braços cruzados (recorte do site oficial, 300 px:
   pedir a versão em alta) saindo por cima do cartão + contorno do E.
7. Planos: Ecom / Performance / AI Master, filtros e "Ver detalhes".
8. Clientes (`#avaliacoes`): 4 depoimentos reais (escritos no `index.html`) numa parede que sobe devagar + cartão do perfil no Google; links e avaliações do Google entram em `avaliacoes.js`.
   Sem link e sem avaliação, a seção NÃO aparece publicada. Com o link do perfil e ainda
   sem avaliação (perfil novo): só o convite "Já é cliente? Conte no Google." No localhost
   mostra cartões marcados "Exemplo" (`?av=novo` mostra o convite).
9. Método M.E.T.O: "Plano pronto em até 14 dias. 90 dias de acompanhamento".
10. Dúvidas: 6 perguntas diretas, respostas de 1 a 2 frases.
11. Fecho: "Estratégia que sai do papel." + "Falar com um especialista" e "Ver portfólio".
    Rodapé com WhatsApp, Instagram, privacidade, termos e preferências de cookies.

**Telas próprias (`telas.js`, `<dialog>`):** abrem num círculo de luz a partir do botão,
ganham endereço (#consultor, #projetos) e o "voltar" fecha. O E 3D para de desenhar
enquanto uma tela está aberta.
- **Consultor E** (`#tela-consultor`): todo botão de contato (`data-consultor="..."`) abre
  aqui, e a saudação muda conforme o botão (plano, área do topo, portfólio, especialista).
  À esquerda, a ficha se preenche em tempo real; no celular, uma barrinha de progresso.
- **Projetos** (`#tela-projetos`, v4): índice com 3 capítulos. **01 Lojas e cardápios:** Trevor
  Store (destaque: site + celular com a página de links), Juli Modas e Nossa Hamburgueria
  (sem link público: quadros que se revezam e "Ver ao vivo com um especialista", que abre o
  Consultor), Monver, Vértice (streetwear, brisk-beryl-tybfm6x.tmp.now, endereço temporário),
  Pizza Mania (pizza-mania-galdino.vercel.app) e Sip Club (sip-club-galdino.guigaldinopgb928.chatgpt.site)
  lado a lado, e Sushi Verse (sushi-verse-galdino.vercel.app). Todos com link aberto e 4 quadros. **02 Sites e plataformas:** CFP Construtora, Tatiane Imóveis, Éther Nº 01
  (ether-parfum.vercel.app), Paulo César Ferrari Advocacia, Comunidade Transbordo, TJ‑SP Study.
  **03 Gestão, sistemas e IA:** painel "A gente também escreve o sistema" com CRM E‑Company,
  Monver, loja e estoque sob medida, PropScale, agente de IA no WhatsApp, prospecção B2B;
  demonstração ao vivo (sistema com dado de cliente não fica aberto). Tour 3D retirado.
  Rótulo "Cliente" só em Ferrari e Transbordo (repositório diz "cliente real"); Monver =
  "projeto autoral". No celular, as fotos passeiam e os quadros trocam sozinhos. Fotos em
  `img/projetos/`.

**Dados reais / sem inventar:**
- Preços: **Ecom R$ 1.200/mês** (único com valor). **Performance = "Valor sob consulta".**
  **AI Master = "Proposta personalizada".** Sem selo "Mais escolhido".
- Números e textos: tirados das referências enviadas pelo cliente e do site oficial
  (ecompanyoficial.com): "+80 Milhões de Reais Gerados", "+250 Novos E-Commerces",
  "Não somos uma agência de marketing", "acesso direto aos sócios, com checkpoints
  quinzenais", "entregue em até 14 dias ... 90 dias de acompanhamento", "testado em
  nossas próprias empresas / com nosso próprio capital", "se não conseguirmos ajudar,
  seremos honestos". Depoimentos do site oficial (Carlos Mendes, Juliana Silva, Roberto
  Almeida, Marina Costa): **confirmados como reais e autorizados pelo Guilherme em 21/12/2026**,
  usados como depoimentos de clientes (nunca como avaliação do Google). NÃO usada (não
  confirmada): a "garantia de 30 dias".
- WhatsApp oficial: **(15) 99671-3345** (no código: 5515996713345, em `formulario.js`).
- Instagram: @ecompany_digital.

**Formulário (`diagnostico.html`):** reserva para quem está sem JavaScript (com JavaScript, os
botões abrem o Consultor E). Os links levam para cá já com o
interesse marcado (`?plano=`, `?quero=`, `?origem=`). 3 etapas: **Você** (nome, cargo; se não for o
dono, nome do dono) · **Empresa** (nome, nicho, o que vende, faturamento mensal, site/Instagram) ·
**Objetivo** (criar loja, melhorar loja, marketing/tráfego, criativos, IA/automação, gestão,
portfólio, orientação + plano de interesse + mensagem). No fim, abre o WhatsApp com uma mensagem
organizada. **As respostas não ficam salvas no site** (sem servidor, banco ou cookie). Limite: o
contato só chega se a pessoa tocar em "enviar" no WhatsApp.

**Copy (v2, 21/12/2026):** fala direto com o dono de e-commerce, sem explicar demais e sem
promessa. Dores reais: depender do marketplace, loja que não vende, não saber quanto sobra,
fazer tudo na mão. Botões: "Quero vender mais", "Quero automatizar minha loja", "Quero minha
loja vendendo". Hífens de "E-Company"/"e-commerce" no texto não quebram linha (U+2011).

**Consultor E (`consultor.js`):** pergunta aberta (texto livre, com leitura de palavras-chave)
ou lista, depois canal, faturamento e verba de anúncio. Regras em `recomendar()`:
sem faturamento e sem verba = "Ainda não é a hora" (com 3 passos e link de orientação);
até R$ 50 mil = Ecom (Performance se já investe e quer escalar/automatizar/tem 2 canais);
R$ 50–100 mil = Performance; R$ 100–500 mil = Performance (AI Master se a dor é gestão ou
operação manual); acima de R$ 500 mil = AI Master. Roda só no navegador (não é IA, não envia
nada). Depois da indicação pede nome e loja (ou @) e abre o WhatsApp com a ficha inteira
(interesse, situação, canal, faturamento, verba, indicação). v4: poucas saídas (sem o atalho
"Prefiro falar direto no WhatsApp" e sem "Ver o plano" no resultado); no fim, uma cortina azul
se fecha com o E e "Abrindo o seu WhatsApp", e o WhatsApp abre na mesma aba. O que a pessoa digita nunca vira HTML.

**Cookies e Google Analytics (`consentimento.js`):** aviso depois da abertura, com Aceitar /
Recusar / Personalizar. GA4 só carrega depois do "Aceitar" (modo de consentimento com tudo
negado; anúncios sempre negados; endereço enviado sem dados do formulário). Eventos:
`clique_cta` (origem), `consultor_resultado` (plano), `generate_lead` (plano, origem).
**ID do GA4 ainda vazio (GA_ID)**: sem ele, nada é medido.
Páginas: `privacidade.html` (LGPD) e `termos.html`.

**Paleta:** azul profundo #06143B / #081A43 · elétrico #1457FF · céu #64A7FF ·
off-white #F5F4F0 · **verde-menta #8CF8D0 só nos CTAs**.

**Técnica:** HTML + CSS + JS puro; Three.js r181 dentro de `vendor/` (sem CDN).
Sem WebGL, sem JavaScript ou com "reduzir movimento", o site aparece completo com o E
desenhado em SVG (`img/e-marca.svg`) e nada se mexe.

**Imagens:** nenhuma gerada por IA (custo 0). O E e os ícones são feitos em código.
Chave de API do Google AI Studio: **deve ser trocada** (foi exposta no chat); fica só em
`.env`, nunca no site.

**Publicado (v4, 21/12/2026):** https://ecompany-site-steel.vercel.app (Vercel, conta
guigaldinopgb928-9129, projeto ecompany-site). Sobe só uma cópia limpa dos arquivos do site
(sem `.env`, BRIEF, testes, referências). O domínio ecompanyoficial.com não foi mexido.

**Rodada 5 (21/12/2026, publicada):**
- Planos: o filtro (Ecom / Performance / AI Master) e o "Ver detalhes" centralizam o plano
  escolhido ao lado de uma ficha com "Entra no plano", "Como funciona" e "Não entra". Só o E
  daquele plano aparece (`e3d.js`: `visible` sempre true/false; E's escondidos durante a troca).
- Pixel da Meta pronto em `consentimento.js`, **PIXEL_ID vazio**: só carrega depois do
  "Aceitar", sem correspondência avançada, com apenas plano e origem nos eventos. Recusar apaga
  `_fbp`/`_fbc`. A política de privacidade já cita o Pixel.
- Monver (loja React + Shopify) no capítulo 01 do portfólio, em cartão largo.
- Segurança: publicação montada por `scripts/montar-publicacao.mjs` (pasta limpa + `vercel.json`
  com CSP por hash, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy). Nenhuma chave
  no código publicado.
- GitHub: código do site no repositório **privado** `ecompany-site` (fora do portfólio). Projetos
  públicos novos: site-cfp-construtora, site-tatiane-imoveis, cardapio-hamburgueria,
  monver-loja-shopify, site-trevor-store; `solido` virou `escudo-digital`.

**Rodada 6 (21/12/2026, publicada): abertura fluida.** No computador do cliente (placa integrada)
a abertura rodava a ~14 quadros/s com paradas de até 0,8 s; agora ~60 quadros/s (o limite da tela).
- O maior peso eram os pulsos de luz do topo: cada quadro redesenhava o fundo desfocado inteiro.
  Cada universo agora tem 2 camadas (`.world > svg` parado + `.w-pulsos` por cima); só o universo
  à mostra anima e, durante a abertura, os pulsos ficam parados. O topo, depois da abertura,
  também ficou mais leve (77 → 135 quadros/s).
- `e3d.js`: espera os shaders com `compileAsync` + desenho de ensaio antes do 1º quadro; o relógio
  da abertura só anda depois de um quadro rápido (classe `ab-ensaio`); relógio elástico (engasgo
  isolado vira pausa, não pulo; aparelho lento segue no tempo real); qualidade adaptativa só
  depois da abertura; aparelho muito lento abre o portal em 5 s.
- CSS da abertura: cada efeito em camada própria (`will-change`), desenhado a 1% enquanto o 3D
  carrega; sem desfoque animado no texto; vórtice no mesmo desenho num quadrado menor; sem
  `mix-blend-mode` no clarão. Visual conferido quadro a quadro contra a versão anterior.

**Rodada 7 (21/12/2026, publicada): Google e clientes.**
- Perfil da Empresa no Google **criado** na conta Google do Guilherme (código da loja
  05427266921426128009): E‑Company · Consultoria empresarial (+ Consultoria em Marketing,
  Webdesigner, Empresa de Software) · sem endereço público, área Sorocaba e Região Metropolitana ·
  seg a sáb 9h–18h · telefone, WhatsApp, site, Instagram · descrição · 10 serviços · agendamento
  on‑line e português · logo, capa e 4 fotos. **Falta a verificação (só o dono):** até lá o perfil
  não aparece no Google e não existe link público nem link de avaliação.
- Site: seção "Clientes" sempre à vista (também sem JavaScript), item "Clientes" no menu,
  cartão do perfil no Google; botões do Google só aparecem quando os links forem preenchidos em
  `avaliacoes.js`.

**Rodada 8 (22/12/2026, publicada): Sushi Verse e menu.**
- Sushi Verse no capítulo 01 do portfólio (4 quadros dos pratos se revezando, `img/projetos/sushi-*.webp`,
  fotos tiradas do próprio site publicado), em cartão largo com a imagem à direita.
- Pulo pelo menu: `section[id] { scroll-margin-top }` para o título da seção não pousar encostado
  no menu (antes, "Plataforma" pousava colado nele).
- O Guilherme gostou da seção Clientes e pediu que ela fique publicada (está no ar desde a rodada 7).

**Rodada 9 (22/12/2026, publicada): tela infinita e 3 projetos.**
- Celular de ponta a ponta: `viewport-fit=cover` nas 4 páginas e fundo-base azul (`html { background: #040d27 }`),
  então não sobra faixa clara nas bordas nem ao puxar além do topo/fim. Menu, aviso de cookies, telas do
  Consultor e de Projetos e rodapé respeitam o entalhe e a barra de gestos (`env(safe-area-inset-*)`).
- A barra do navegador (`theme-color`) acompanha a cor do que está no topo da tela (fim do `app.js`).
- Portfólio, capítulo 01: Vértice (cartão largo), Pizza Mania e Sip Club (lado a lado), Sushi Verse
  (cartão largo). Fotos tiradas dos próprios sites publicados, `img/projetos/{vertice,pizza,sip}-*.webp`.

**Rodada 10 (22/12/2026, publicada): tela infinita no Safari do iPhone.** O Safari 26 ignora o `theme-color`.
  Ele pinta as barras de cima e de baixo com a cor de um elemento fixo que encoste na borda (sonda a 4px da
  borda, no meio; precisa ter 90% da largura e menos de 105% da altura da tela; transparente vira faixa
  escura). Sem nada fixo na borda, o site aparece por baixo das barras. Mudanças: o canvas do E fica numa
  moldura fixa de 112vh (`.e3d-moldura`, descartada por ser maior que a tela); o `.nav` começa na pílula
  (`top` no lugar de `padding-top`); o manifesto preso fica com `z-index: -1` dentro de `.manifesto { isolation }`;
  o fundo-base (`html`) acompanha o site (topo da página = cor do topo; depois, a cor de baixo da tela).
  Teste: `safari-sonda.mjs` repete a regra do WebKit (antes: 27 faixas no celular; agora: nenhuma).
  O Repositório `ecompany-site` está público por decisão do Guilherme (22/12/2026).

**Rodada 11 (23/12/2026, publicada).** Faixa do relógio no Safari: sem fixo na borda, o Safari pinta a faixa
  com a cor de fundo do documento (cor do body por cima da do html; imagem não conta). O creme do body virou
  `linear-gradient`, e o html leva a cor do topo de cada página (no index, o app.js acompanha a rolagem).
  Teste: `faixa-relogio.mjs`. Portfólio em 5 capítulos: 01 Marketing e resultado (Fernando/CFP: 3 projetos grandes
  no 1º mês, 12 meses de campanha, a agência anterior não vendeu nenhum, faturamento NÃO pode; Tatiane: 2 projetos
  de casa de R$ 550 mil cada no 2º mês, valores autorizados por ela; Trevor: Instagram + Meta Ads + relatório;
  curso preparatório militar sem número), 02 Lojas e cardápios (+ Tizón), 03 Sites, 04 Sistemas (+ entrada de notas
  para supermercados, repo ecompany-retail-automation; + Escudo Digital), 05 Gestão (relatório semanal da Trevor com
  os números desfocados). A dúvida "vê os números a cada 15 dias" virou "recebe os números toda semana" (fala dele).
  O Instagram da Tatiane no site dela (tatianesilvaimoveis) não abre mais: o case leva ao site.

**Rodada 12 (24/12/2026).** Capítulo 05 do portfólio virou "Como a gente entrega": cartão largo do
  **E‑Company 360** (painel de gestão com a marca da E‑Company, 34 telas, níveis por plano; demonstração aberta
  com lojas e números fictícios em https://ecompany-360.vercel.app, código em
  github.com/guigaldinopgb928-wq/ecompany-360; quadros `img/projetos/e360-1..4.webp`) e, invertido ao lado,
  o relatório semanal da Trevor (desfocado). Capítulo 04: "dado de cliente real" não fica aberto ao público.
  O 360 foi feito do zero, usando os 18 sistemas que ele mandou só como lista de funções.

**Rodada 13 (24/12/2026).** Abertura sem a barrinha de carregamento e sem "Toque/Clique para pular" (tocar,
  clicar, rolar ou apertar uma tecla continua pulando; o feixe de luz horizontal continua). Faixa do relógio:
  com a página no topo, o Safari sempre pinta uma faixa lisa de uma cor só (o site não passa por baixo dela).
  Antes ela ficava diferente do topo do site (diferença 20 a 33 em RGB, porque o topo tem luz e vinheta).
  Agora a beirada de cima do topo (`.hero::before`, cor `--topo` de cada mundo), da abertura e do diagnóstico
  é lisa e se dissolve para baixo, e o `app.js` passa essa mesma cor ao fundo do documento: diferença 0.
  Teste: `faixa-medir.mjs` (scratchpad). Rolando, o site passa por baixo das barras.

**Rodada 15 (27/12/2026).** Botão verde do WhatsApp fixo no canto inferior direito das quatro páginas ("Qualquer dúvida,
  entre em contato"), com a mensagem pronta "Oi! Vim pelo site da E-Company e tenho uma dúvida." (`.zap` no
  `estilo.css`, `zap.js`). Até 1100 px de largura o texto aparece no começo e, ao rolar, fica só o símbolo; no
  formulário e em tela baixa já nasce só o símbolo. Fica por baixo da abertura, do menu e das telas cheias. O rodapé ganhou espaço
  embaixo para o botão nunca cobrir os links. O clique vira `clique_whatsapp` no Google e `Contact` na Meta, só com permissão.
  Estreito de propósito: não vira faixa no Safari (conferido com a sonda).

**Rodada 16 (27/12/2026).** O Consultor E passou a ouvir a pessoa, no roteiro do Guilherme: nome, @ pessoal, @ da empresa, ramo, como
  podemos ajudar, faixa de faturamento, mês passado, gargalos, o que tira o sono e o papel na empresa. Agradece, dá os
  parabéns e monta uma mensagem organizada para o WhatsApp (dá para ler antes de enviar). Saiu a indicação automática de plano: quem
  indica é o especialista. Nada fica salvo no site. Seções novas: "Na prática" (Exploração, Lapidação, Escala, Extração e o
  trabalho junto do comercial) e os três passos depois da conversa, no fecho. Corrigido: a cortina escondida deixava a
  tela do Consultor rolar para o lado. Privacidade e termos atualizados.

**Rodada 17 (27/12/2026).** Seção nova "Para quem é" (#para-quem), entre os números e "Onde o seu e-commerce trava": donos de
  e-commerce, donos de SaaS e empresas de serviço, em três barras que formam o E. A barra inteira abre o Consultor E, que
  recebe a pessoa pelo tipo de negócio e troca as sugestões de ramo e de gargalos. Já atendidos, segundo o Guilherme: loja de
  roupa física, loja virtual, corretor de imóveis, construtor e pintor. SaaS é público-alvo: não dizer que já atendemos.

**Rodada 18 (27/12/2026).** Textos do site para os três públicos (e-commerce como principal, SaaS e empresas de serviço): título do
  Google, botões, "Onde o seu negócio trava", planos (menos o Ecom, que é de loja), rodapé, formulário (ramos novos: SaaS, imóveis, construção e
  serviços), termos e privacidade. Seguem falando de e-commerce, de propósito: "+250 novos e-commerces", a história do Guilherme e os
  depoimentos. Corrigido em tela de 320 px: formulário cortado à direita e botão verde por cima do botão principal.

**Google Meu Negócio:** kit em `google-meu-negocio/` (textos, serviços, produtos, 5 postagens,
fotos). Produtos (planos) e postagens ainda não foram lançados no perfil.

**Pendências com o cliente:** link permanente da Vértice (o tmp.now é temporário) · verificar o perfil no Google + mandar o link do perfil e o de
avaliação (e as avaliações reais, quando vierem) · foto do Guilherme em alta
resolução, sem fundo · links públicos da Juli Modas e da Hamburgueria, se forem ao ar ·
confirmar que Ferrari e Transbordo aceitam aparecer como clientes ·
ID do Google Analytics 4 (G-...) · ID do Pixel da Meta · loja Shopify ativa para a Monver ·
login no GitHub para foto, nome e projetos fixados · razão social, CNPJ e e-mail
para rodapé/privacidade/termos · se o diagnóstico é gratuito · se a verba de anúncio é
sempre à parte · se "14 dias + 90 dias de acompanhamento" vale para todos os planos · foto do
Guilherme em alta resolução · casos reais (com autorização) · revisão jurídica da política e
dos termos.
