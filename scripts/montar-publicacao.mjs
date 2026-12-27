// Monta a pasta que vai para a Vercel: só os arquivos do site (nada de .env, testes,
// referências ou anotações) + vercel.json com os cabeçalhos de segurança.
//
//   node scripts/montar-publicacao.mjs <pasta-de-destino>
//   cd <pasta-de-destino> && npx vercel deploy --prod
//
// A política de conteúdo (CSP) só deixa rodar scripts do próprio site, do Google
// Analytics e do Pixel da Meta. Os scripts escritos dentro do HTML entram pelo
// "hash" do conteúdo, calculado aqui a cada publicação (editou o HTML, é só rodar de novo).
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const destino = process.argv[2] && resolve(process.argv[2]);
if (!destino) {
  console.error("uso: node scripts/montar-publicacao.mjs <pasta-de-destino>");
  process.exit(1);
}
if (destino === raiz || destino.startsWith(raiz + "\\") || destino.startsWith(raiz + "/")) {
  console.error("o destino precisa ficar fora da pasta do site");
  process.exit(1);
}

const PAGINAS = ["index.html", "privacidade.html", "termos.html", "diagnostico.html"];
const ARQUIVOS = [...PAGINAS, "estilo.css", "formulario.css", "app.js", "avaliacoes.js", "consentimento.js", "consultor.js", "e3d.js", "formulario.js", "telas.js", "zap.js"];
const PASTAS = ["img", "vendor"];

mkdirSync(destino, { recursive: true });
// limpa o que é do site (a pasta .vercel, que liga ao projeto, fica)
for (const item of [...ARQUIVOS, ...PASTAS, "vercel.json"]) rmSync(join(destino, item), { recursive: true, force: true });
for (const a of ARQUIVOS) cpSync(join(raiz, a), join(destino, a));
for (const p of PASTAS) cpSync(join(raiz, p), join(destino, p), { recursive: true });

// hashes dos scripts escritos dentro do HTML (inclusive o importmap do Three.js)
const hashes = new Set();
for (const pg of PAGINAS) {
  const html = readFileSync(join(raiz, pg), "utf8");
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    hashes.add(`'sha256-${createHash("sha256").update(m[1], "utf8").digest("base64")}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(" ")} https://www.googletagmanager.com https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://www.facebook.com",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://connect.facebook.net",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const config = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  headers: [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      ],
    },
  ],
};
writeFileSync(join(destino, "vercel.json"), JSON.stringify(config, null, 2) + "\n");

const sobrou = [".env", "BRIEF.md", "package.json", "node_modules", "referencias", "_antigos", "verificacao", "google-meu-negocio", "scripts"].filter((x) => existsSync(join(destino, x)));
if (sobrou.length) {
  console.error("ATENÇÃO, isto não devia estar no destino:", sobrou.join(", "));
  process.exit(1);
}
console.log(`pronto: ${ARQUIVOS.length} arquivos + ${PASTAS.join(", ")} + vercel.json (${hashes.size} scripts no HTML com hash)`);
