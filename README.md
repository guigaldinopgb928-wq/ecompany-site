# E-Company: site institucional (repositório privado)

Site da E-Company, agência de marketing, tecnologia e gestão para e-commerces. Página única com um "E" em 3D (WebGL) que viaja entre as seções, consultor por perguntas que indica o plano certo, portfólio, avaliações do Google e diagnóstico que chega pelo WhatsApp. Nenhum dado de formulário fica salvo no site.

No ar (prévia): https://ecompany-site-steel.vercel.app

## Estrutura

```
index.html            Página principal (abertura, hero com 3 universos, planos, método, dúvidas, fecho)
diagnostico.html      Diagnóstico em 3 etapas, enviado pelo WhatsApp
privacidade.html      Política de privacidade (LGPD)
termos.html           Termos de uso
estilo.css            Estilos do site · formulario.css: estilos do diagnóstico
e3d.js                O "E" em 3D (Three.js): um canvas fixo desenhado sobre as vagas [data-e]
app.js                Rolagem, menu, filtro dos planos, palavras que acendem
telas.js              Telas em <dialog> (Consultor e Projetos)
consultor.js          Consultor E (roteiro fixo, não é IA): ouve o caso e monta a mensagem do WhatsApp
formulario.js         Diagnóstico: validação e montagem da mensagem do WhatsApp
zap.js                Botão do WhatsApp no canto inferior direito
avaliacoes.js         Avaliações do Google (só aparece com dados reais)
consentimento.js      Cookies: Google Analytics e Pixel da Meta só depois do "Aceitar"
vendor/three/         Three.js r181 (licença MIT)
img/                  Marca, foto do fundador e telas do portfólio
scripts/              Montagem da pasta de publicação (com cabeçalhos de segurança)
google-meu-negocio/   Textos e fotos para o perfil da empresa no Google
BRIEF.md              Decisões, fontes dos dados e pendências
```

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```bash
npx serve .
```

## Publicar

Nunca publique esta pasta direto: ela tem anotações e, na máquina, um `.env`. A publicação sai de uma pasta limpa:

```bash
node scripts/montar-publicacao.mjs ../ecompany-publicacao
cd ../ecompany-publicacao
npx vercel deploy --prod
```

O script copia só os arquivos do site e gera o `vercel.json` com a política de conteúdo (CSP), `X-Frame-Options`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`. Os scripts escritos dentro do HTML entram na CSP pelo hash, recalculado a cada publicação.

## Pendências

- `GA_ID` e `PIXEL_ID` em `consentimento.js` (vazios até a E-Company enviar os IDs).
- Links do Google em `avaliacoes.js` quando o perfil for verificado.
- Razão social e CNPJ no rodapé.
