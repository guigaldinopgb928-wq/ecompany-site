/* E-Company — botão do WhatsApp (canto inferior direito, em todas as páginas).
   O link funciona sem este arquivo. Aqui: em tela pequena o texto aparece no começo da página e,
   ao rolar, fica só o símbolo (não cobre a leitura); e o clique é contado, se a pessoa permitiu. */
(() => {
  "use strict";
  const zap = document.querySelector(".zap");
  if (!zap) return;
  zap.addEventListener("click", () => window.ecMedir?.("clique_whatsapp", { origem: "botao-canto" }));
  if (document.body.classList.contains("pg-form")) return; // no formulário já nasce só com o símbolo
  const ajustar = () => zap.classList.toggle("curto", scrollY > innerHeight * 0.35);
  addEventListener("scroll", ajustar, { passive: true });
  ajustar();
})();
