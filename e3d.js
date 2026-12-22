/*
  e3d.js — o "E" da E-Company em 3D real (WebGL / Three.js).

  Um único canvas fixo cobre a tela. Cada lugar do site que mostra o E tem uma
  "vaga" no HTML ([data-e]). A cada quadro, o E é desenhado exatamente sobre a
  vaga (1 unidade 3D = 1 pixel CSS), então ele rola junto com a página.

  - hero : abre montando as 3 barras, levita, segue o mouse, gira 360° na troca
           de universo e VIAJA pela rolagem até a vaga da seção 2 (também no
           celular; no toque, em vez de seguir o mouse, ele "olha em volta").
  - model: a vaga de pouso (com movimento reduzido tem o próprio E).
  - plan : um E pequeno por plano; entra girando quando o cartão aparece.
  - fecho: o E volta no fim da página.
  - abertura: na 1ª visita da sessão, o E se monta numa tela de entrada,
    gira, solta um clarão e voa até o topo enquanto o portal abre (~2,7 s).

  Sem WebGL, sem JS ou com erro: as imagens estáticas (.e-static) continuam lá.
*/
import * as THREE from "three";
import { mergeVertices, mergeGeometries } from "./vendor/three/addons/BufferGeometryUtils.js";

const html = document.documentElement;
const canvas = document.getElementById("e3d");
const mqReduced = matchMedia("(prefers-reduced-motion: reduce)");
const mqMobile = matchMedia("(max-width: 760px)");
const mqFine = matchMedia("(hover: hover) and (pointer: fine)");

const DEG = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeOutBack = (t, s = 1.6) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const easeInOutBack = (t, s = 1.2) => {
  const c = s * 1.525;
  return t < 0.5
    ? (Math.pow(2 * t, 2) * ((c + 1) * 2 * t - c)) / 2
    : (Math.pow(2 * t - 2, 2) * ((c + 1) * (t * 2 - 2) + c) + 2) / 2;
};
// suavização independente do FPS
const damp = (cur, target, k, dt) => lerp(cur, target, clamp(1 - Math.exp(-k * dt)));

function webglDisponivel() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* ---------------- geometria: o desenho REAL da marca ---------------- */
// Mesmo traçado do logo (viewBox 160x178), cantos suavizados r=6.
function formasDaMarca() {
  const X = (x) => x - 80;
  const Y = (y) => 88.5 - y; // SVG desce, 3D sobe
  const f = (desenho) => {
    const s = new THREE.Shape();
    desenho(s);
    return s;
  };
  const topo = f((p) => {
    p.moveTo(X(9), Y(46));
    p.quadraticCurveTo(X(3), Y(46), X(3), Y(40));
    p.bezierCurveTo(X(3), Y(23), X(20), Y(5), X(44), Y(5));
    p.lineTo(X(151), Y(5));
    p.quadraticCurveTo(X(157), Y(5), X(157), Y(11));
    p.bezierCurveTo(X(157), Y(28), X(140), Y(46), X(116), Y(46));
    p.lineTo(X(9), Y(46));
  });
  const meio = f((p) => {
    p.moveTo(X(9), Y(70));
    p.lineTo(X(126), Y(70));
    p.quadraticCurveTo(X(132), Y(70), X(132), Y(76));
    p.lineTo(X(132), Y(102));
    p.quadraticCurveTo(X(132), Y(108), X(126), Y(108));
    p.lineTo(X(9), Y(108));
    p.quadraticCurveTo(X(3), Y(108), X(3), Y(102));
    p.lineTo(X(3), Y(76));
    p.quadraticCurveTo(X(3), Y(70), X(9), Y(70));
  });
  const base = f((p) => {
    p.moveTo(X(9), Y(131));
    p.lineTo(X(151), Y(131));
    p.quadraticCurveTo(X(157), Y(131), X(157), Y(137));
    p.bezierCurveTo(X(157), Y(154), X(140), Y(172), X(116), Y(172));
    p.lineTo(X(9), Y(172));
    p.quadraticCurveTo(X(3), Y(172), X(3), Y(166));
    p.lineTo(X(3), Y(137));
    p.quadraticCurveTo(X(3), Y(131), X(9), Y(131));
  });
  return [topo, meio, base];
}

// Faces (frente/trás) ficam perfeitamente planas; laterais + chanfro são
// suavizados (sem facetas). Chanfro grande = bordas arredondadas, "pílula".
// Cor por vértice: cada barra clareia para cima, como luz de estúdio vinda do alto.
const COR_BAIXO = new THREE.Color(0xd5ddef);
const COR_CIMA = new THREE.Color(0xffffff);
function geometriaDaBarra(shape) {
  const PROF = 22;
  const g0 = new THREE.ExtrudeGeometry(shape, {
    depth: PROF,
    bevelEnabled: true,
    bevelThickness: 11,
    bevelSize: 7.5,
    bevelOffset: -4,
    bevelSegments: 14,
    curveSegments: 44,
  });
  g0.translate(0, 0, -PROF / 2);
  const pos = g0.attributes.position.array;
  const partes = g0.groups.map((gr) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos.slice(gr.start * 3, (gr.start + gr.count) * 3), 3));
    if (gr.materialIndex === 0) {
      g.computeVertexNormals(); // tampa: normais planas exatas
      return g;
    }
    const s = mergeVertices(g, 0.02); // lateral/chanfro: normais suaves
    s.computeVertexNormals();
    return s.toNonIndexed();
  });
  const g = mergeGeometries(partes);
  g0.dispose();
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  const p = g.attributes.position;
  const cores = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = Math.pow(clamp((p.getY(i) - min.y) / (max.y - min.y)), 0.75);
    c.copy(COR_BAIXO).lerp(COR_CIMA, t);
    cores[i * 3] = c.r;
    cores[i * 3 + 1] = c.g;
    cores[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  return g;
}

/* ---------------- estúdio de luz (reflexos do material) ---------------- */
function estudio() {
  const s = new THREE.Scene();
  s.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(40, 32, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0e1630), side: THREE.BackSide })
    )
  );
  const painel = (w, h, cor, forca, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
    return m;
  };
  // Como numa foto de produto: luz branca grande na frente e em cima (faces brancas
  // e brilhantes); azul só atrás/embaixo, para as BORDAS ficarem azuis.
  // contraluz grande ATRÁS: a borda (onde a superfície fica de quina para a câmera)
  // reflete o que está atrás do objeto -> contorno claro, sem pontinhos escuros
  painel(34, 24, 0xcad8ff, 1.15, [0, 1, -17]);
  painel(20, 8, 0xffffff, 4.0, [0, 12, 4]); //     softbox de cima
  painel(16, 9, 0xf4f7ff, 1.7, [0, 2, 14]); //     softbox frontal -> face branca
  painel(8, 14, 0xffffff, 2.6, [-13, 3, 7]); //    luz principal à esquerda
  painel(1.4, 18, 0xffffff, 7.0, [11, 1, 6]); //   faixa fina -> risco de brilho
  painel(8, 14, 0x2a62ff, 2.6, [-14, -2, -6]); //  azul atrás à esquerda
  painel(8, 14, 0x1d8bff, 2.2, [14, -3, -7]); //   azul atrás à direita
  painel(26, 10, 0x2346b0, 1.3, [0, -13, 0]); //   chão azul -> bisel de baixo azul
  return s;
}

/* ---------------- sombra de contato (textura gerada) ---------------- */
function texturaSombra() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(6,20,59,0.55)");
  g.addColorStop(0.45, "rgba(6,20,59,0.22)");
  g.addColorStop(1, "rgba(6,20,59,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 1, 10, 30000);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = estudio();
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  pmrem.dispose();
  scene.environmentIntensity = 1.0;

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-0.45, 0.85, 1);
  const fill = new THREE.DirectionalLight(0xf2f6ff, 0.7);
  fill.position.set(0.7, 0.1, 1);
  const rim = new THREE.DirectionalLight(0x2f6bff, 3.4);
  rim.position.set(0.95, 0.25, -0.75);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9fb3dd, 0.75);
  scene.add(key, fill, rim, hemi);

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    sheen: 0.2,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0x9cc0ff),
  });
  const geos = formasDaMarca().map(geometriaDaBarra);
  const sombraMat = new THREE.MeshBasicMaterial({
    map: texturaSombra(),
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const sombraGeo = new THREE.PlaneGeometry(1, 1);

  /* ---------- uma instância do E presa a uma vaga do HTML ---------- */
  class InstanciaE {
    constructor(slot, tipo, i = 0) {
      this.slot = slot;
      this.tipo = tipo;
      this.i = i;
      this.root = new THREE.Group();
      this.pivot = new THREE.Group();
      this.pivot.rotation.order = "XYZ";
      this.barras = geos.map((g) => {
        const m = new THREE.Mesh(g, material);
        this.pivot.add(m);
        return m;
      });
      this.sombraMat = sombraMat.clone();
      this.sombra = new THREE.Mesh(sombraGeo, this.sombraMat);
      this.sombra.position.set(4, -112, -80);
      this.sombra.scale.set(190, 46, 1);
      this.root.add(this.pivot, this.sombra);
      scene.add(this.root);
      this.cur = null; // estado suavizado {x,y,s,rx,ry,rz}
      this.giroIni = -10; // giro 360° (troca de universo / hover)
      this.entrada = null; // momento em que entrou na tela
      this.visto = false;
    }
    rect() {
      const r = this.slot.getBoundingClientRect();
      return r.width > 0 ? r : null;
    }
  }

  const slot = (q) => document.querySelector(q);
  const heroSlot = slot('[data-e="hero"]');
  const modelSlot = slot('[data-e="model"]');
  const fechoSlot = slot('[data-e="fecho"]');
  const planSlots = [...document.querySelectorAll('[data-e="plan"]')];

  const hero = heroSlot ? new InstanciaE(heroSlot, "hero") : null;
  const model = modelSlot ? new InstanciaE(modelSlot, "model") : null; // só sem viagem
  const fecho = fechoSlot ? new InstanciaE(fechoSlot, "fecho") : null;
  const planos = planSlots.map((s, i) => new InstanciaE(s, "plan", i));
  const gradePlanos = document.querySelector(".plan-grid"); // "troca" = filtro trocando de plano
  const todas = [hero, model, fecho, ...planos].filter(Boolean);

  /* ---------- estado global ---------- */
  let W = 1, H = 1;
  let tempo = 0, ultimo = performance.now(), ritmo = 1 / 60;
  let introIni = null;
  let varreduraIni = -10; // passada de luz pelo E
  let proximaVarredura = 4;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const corRim = new THREE.Color(0x2f6bff);
  const corRimAlvo = new THREE.Color(0x2f6bff);
  const coresMundo = [0x2f6bff, 0x13b5ff, 0x7b6cff]; // marketing / tech / gestão
  const BRANCO = new THREE.Color(0xffffff);
  let movimento = !mqReduced.matches;

  /* ---------- ABERTURA: tela de entrada (o relógio do CSS vem daqui) ---------- */
  const telaAb = document.getElementById("abertura");
  const AB_IMPACTO = 0.84; // as barras se encaixam: clarão + anéis + giro
  const AB_SAI = 1.95; // o portal abre e o E voa para o topo
  const AB_VOO = 0.78;
  const ab = { ativa: !!(telaAb && hero && movimento && html.classList.contains("abrindo")), ini: null, sai: null, fim: false, pedir: false };
  if (ab.ativa) {
    html.dataset.ab = "1"; // cancela a saída de segurança do <head>
    try {
      sessionStorage.setItem("ec-abertura", "1");
    } catch {}
    // tocar, clicar, rolar ou apertar uma tecla pula a abertura
    const pular = (e) => {
      if (ab.fim) return;
      if (e.cancelable && e.type !== "pointerdown") e.preventDefault();
      ab.pedir = true;
    };
    const tecla = (e) => {
      if (["Escape", "Enter", " ", "ArrowDown", "PageDown", "End", "Home", "ArrowUp", "PageUp"].includes(e.key)) pular(e);
    };
    telaAb.addEventListener("pointerdown", pular);
    addEventListener("wheel", pular, { passive: false });
    addEventListener("touchmove", pular, { passive: false });
    addEventListener("keydown", tecla);
    ab.soltar = () => {
      telaAb.removeEventListener("pointerdown", pular);
      removeEventListener("wheel", pular);
      removeEventListener("touchmove", pular);
      removeEventListener("keydown", tecla);
    };
  } else html.classList.remove("abrindo");

  function viajar() {
    return movimento && hero && model;
  }

  function redimensionar() {
    W = document.documentElement.clientWidth || innerWidth;
    H = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, mqMobile.matches ? 2 : 1.75) * qualidade;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    camera.aspect = W / H;
    camera.fov = 22;
    camera.position.set(0, 0, H / 2 / Math.tan((camera.fov * DEG) / 2));
    camera.near = 10;
    camera.far = camera.position.z * 4;
    camera.updateProjectionMatrix();
  }
  let qualidade = 1;
  redimensionar();
  addEventListener("resize", redimensionar);
  if (window.visualViewport) visualViewport.addEventListener("resize", redimensionar);

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      mouse.x = (e.clientX / W - 0.5) * 2;
      mouse.y = (e.clientY / H - 0.5) * 2;
    },
    { passive: true }
  );
  document.addEventListener("mouseleave", () => {
    mouse.x = 0;
    mouse.y = 0;
  });

  // troca de universo (vem do app.js)
  document.addEventListener("e:mundo", (ev) => {
    const i = ev.detail?.indice ?? 0;
    corRimAlvo.set(coresMundo[i] ?? coresMundo[0]);
    if (!movimento) {
      corRim.copy(corRimAlvo);
      return;
    }
    if (hero) hero.giroIni = tempo;
    varreduraIni = tempo + 0.35;
  });

  // passar o mouse (ou tocar) no cartão do plano faz o E dele girar
  planos.forEach((p) => {
    const card = p.slot.closest(".plan");
    const girar = () => {
      if (movimento && tempo - p.giroIni > 1.2) p.giroIni = tempo;
    };
    if (card) {
      card.addEventListener("pointerenter", girar);
      card.addEventListener("pointerdown", (e) => e.pointerType !== "mouse" && girar());
    }
  });

  mqReduced.addEventListener?.("change", () => {
    movimento = !mqReduced.matches;
  });

  /* ---------- poses de cada tipo ---------- */
  // Pose base (da referência): leve inclinação 3D para mostrar o volume.
  const POSE = {
    hero: [-11, -15, 9],
    model: [-10, -16, 11],
    plan: [-10, -15, 10],
    fecho: [-9, -18, 9],
  };

  function levitacao(fase, periodo = 8) {
    // vai e volta como na referência: X 12°->5°, Y -16°->13°, Z 9°->7°, sobe 9px
    if (!movimento) return { rx: 0, ry: 0, rz: 0, ty: 0 };
    const s = (1 - Math.cos((2 * Math.PI * (tempo + fase)) / periodo)) / 2;
    return { rx: lerp(-1, 6, s) * DEG, ry: lerp(-1, 28, s) * DEG, rz: lerp(0, -2, s) * DEG, ty: 9 * s };
  }

  function giro(inst) {
    // 0 -> 360° com antecipação e assentamento (troca de universo / hover)
    const p = clamp((tempo - inst.giroIni) / 1.05);
    if (p <= 0 || p >= 1) return { ry: 0, sep: 0 };
    return { ry: Math.PI * 2 * easeInOutBack(p), sep: Math.sin(Math.PI * p) };
  }

  // alvo.y vem em coordenadas do DOCUMENTO: parado numa vaga o alvo não muda,
  // então o E fica colado na página; só desliza (com inércia) durante a viagem.
  function aplicar(inst, alvo, dt, k = 9) {
    if (!inst.cur || !Number.isFinite(inst.cur.x + inst.cur.y + inst.cur.s)) inst.cur = { ...alvo };
    const c = inst.cur;
    for (const key of ["x", "y", "s", "rx", "ry", "rz"]) c[key] = damp(c[key], alvo[key], k, dt);
    inst.root.position.set(c.x - W / 2, H / 2 - (c.y - scrollY), 0);
    inst.root.scale.setScalar(c.s);
    inst.pivot.rotation.set(c.rx, c.ry, c.rz);
  }

  function barrasMontagem(inst, sep) {
    // abertura: as 3 barras chegam do fundo e se encaixam
    const ini = [
      [260, 230, -950, 0.9, -1.5, 0.6],
      [-340, 10, -760, -0.7, 1.3, -0.3],
      [250, -250, -950, 0.8, 1.7, -0.5],
    ];
    inst.barras.forEach((m, i) => {
      let q = 1;
      if (introIni !== null && movimento && inst.tipo === "hero") {
        q = easeOutExpo(clamp((tempo - introIni - i * 0.12) / 1.25));
      }
      const longe = inst.tipo === "hero" && ab.ativa ? 1.8 : 1;
      const [x, y, z, rx, ry, rz] = ini[i].map((v, k) => (k < 3 ? v * longe : v * (longe > 1 ? 1.5 : 1)));
      const abre = (i === 0 ? 1 : i === 2 ? -1 : 0) * 16 * sep;
      m.position.set(x * (1 - q), y * (1 - q) + abre, z * (1 - q) + (i === 1 ? 14 * sep : 0));
      m.rotation.set(rx * (1 - q), ry * (1 - q), rz * (1 - q));
    });
  }

  // sempre true/false: o Three.js só esconde um objeto com visible === false
  // (um null deixava o E de um plano escondido desenhado no lugar antigo)
  function naTela(r, margem = 260) {
    return !!r && r.bottom > -margem && r.top < H + margem && r.right > -margem && r.left < W + margem;
  }

  /* ---------- quadro a quadro ---------- */
  let primeiro = true;
  let vazioAntes = false;
  let amostras = 0, somaDt = 0;

  function quadro(agora) {
    requestAnimationFrame(quadro);
    // com uma tela própria aberta (Consultor, Projetos) o E fica escondido: não desenha
    if (html.classList.contains("tela-aberta") && (!ab.ativa || ab.fim)) {
      ultimo = Math.max(ultimo, agora);
      return;
    }
    // (o 1º carimbo pode vir ANTES do fim da preparação: nunca deixar dt < 0)
    const dtReal = Math.max(0, (agora - ultimo) / 1000);
    const dt = clamp(dtReal, 0, 0.05);
    ultimo = Math.max(ultimo, agora);
    // relógio elástico: um engasgo isolado vira uma pausa (a animação continua de onde
    // estava, sem pular um pedaço); num aparelho lento por natureza o tempo segue real
    // (o limite vem do ritmo dos quadros ANTERIORES: o próprio engasgo não se libera)
    tempo += Math.min(dtReal, Math.max(0.05, ritmo * 2.5));
    ritmo = lerp(ritmo, Math.min(dtReal, 1), 0.25);
    if (introIni === null) introIni = tempo + (ab.ativa ? 0.06 : 0.15);

    // abertura: escreve o relógio no CSS e abre o portal.
    // Ensaio geral: os primeiros quadros desenham a pose inicial (t = 0) e o relógio
    // só começa quando o navegador já entrega um quadro rápido. O 1º quadro com
    // tudo à mostra costuma ser lento; se o relógio já estivesse andando, as barras
    // do E pulariam metade do caminho de uma vez.
    let abT = 0, abM = 1;
    if (ab.ativa && !ab.fim) {
      if (ab.ini === null) {
        ab.ensaio = (ab.ensaio || 0) + 1;
        if (ab.ensaio === 1) {
          ab.iniReal = agora;
          html.classList.add("ab-on", "ab-ensaio");
        }
        introIni = tempo + 0.06; // barras paradas longe enquanto o relógio não anda
        if (ab.pedir || (ab.ensaio >= 3 && dtReal < 0.034) || agora - ab.iniReal > 1200) {
          html.classList.remove("ab-ensaio");
          ab.ini = tempo;
          varreduraIni = tempo + AB_IMPACTO + 0.08;
          if (hero) hero.giroIni = tempo + AB_IMPACTO;
        }
      }
      abT = ab.ini === null ? 0 : tempo - ab.ini;
      // aparelho muito lento (o relógio elástico esticaria demais): abre o portal assim mesmo
      if (agora - ab.iniReal > 5000) ab.pedir = true;
      if (ab.sai === null && (abT >= AB_SAI || ab.pedir)) {
        ab.sai = tempo;
        html.classList.add("ab-sai");
        document.dispatchEvent(new CustomEvent("e:abertura-sai"));
      }
      const abS = ab.sai === null ? -10 : tempo - ab.sai;
      abM = ab.sai === null ? 0 : easeInOutCubic(clamp(abS / AB_VOO));
      telaAb.style.setProperty("--abt", abT.toFixed(3));
      telaAb.style.setProperty("--abs", abS.toFixed(3));
      // o próprio E brilha no impacto
      const pi = abT - AB_IMPACTO;
      renderer.toneMappingExposure = 1.08 + (pi > 0 ? 0.65 * Math.exp(-pi * 4.5) * clamp(pi / 0.05) : 0);
      if (abS >= AB_VOO + 0.04) {
        ab.fim = true;
        abM = 1;
        renderer.toneMappingExposure = 1.08;
        html.classList.remove("abrindo", "ab-on", "ab-sai");
        ab.soltar();
        document.dispatchEvent(new CustomEvent("e:abertura-fim"));
      }
    }

    // qualidade adaptativa: se o aparelho sofrer, baixa a resolução uma vez
    // (medida depois da abertura: trocar a resolução no meio dela daria um tranco)
    if (amostras < 90 && (!ab.ativa || ab.fim)) {
      amostras++;
      somaDt += dt;
      if (amostras === 90 && somaDt / 90 > 0.028 && qualidade === 1) {
        qualidade = 0.7;
        redimensionar();
      }
    }

    // no toque não há mouse: o E "olha em volta" sozinho, devagar
    const olharX = movimento ? (mqFine.matches ? mouse.x : 0.55 * Math.sin(tempo * 0.55)) : 0;
    const olharY = movimento ? (mqFine.matches ? mouse.y : 0.35 * Math.sin(tempo * 0.42 + 1.3)) : 0;
    mouse.sx = damp(mouse.sx, olharX, 4, dt);
    mouse.sy = damp(mouse.sy, olharY, 4, dt);
    corRim.lerp(corRimAlvo, 1 - Math.exp(-3 * dt));
    rim.color.copy(corRim);
    material.sheenColor.copy(corRim).lerp(BRANCO, 0.5);

    // passada de luz: o ambiente gira e o reflexo corre pela superfície
    if (movimento && introIni !== null && tempo > introIni + 1.25 && varreduraIni < 0) varreduraIni = tempo;
    if (movimento && tempo > proximaVarredura && tempo - varreduraIni > 7) {
      varreduraIni = tempo;
      proximaVarredura = tempo + 9;
    }
    const pv = clamp((tempo - varreduraIni) / 1.3);
    const varredura = pv > 0 && pv < 1 ? lerp(-1.0, 1.0, easeInOutCubic(pv)) : 0;
    scene.environmentRotation.set(0.12 * Math.sin(tempo * 0.21), (movimento ? 0.28 * Math.sin(tempo * 0.33) : 0) + varredura, 0);

    const sy = scrollY;
    let algum = false;

    /* --- E principal (hero -> seção 2) --- */
    if (hero) {
      const hr = hero.rect();
      const mr = model ? model.rect() : null;
      let t = 0;
      let alvo = null;
      if (hr) {
        const hx = hr.left + hr.width / 2;
        const hy = hr.top + sy + hr.height / 2;
        let x = hx, y = hy, tam = hr.width;
        let pose = POSE.hero;
        if (viajar() && mr) {
          const mx = mr.left + mr.width / 2;
          const my = mr.top + sy + mr.height / 2;
          const ini = 24;
          const fim = Math.max(ini + 240, my - H / 2);
          t = clamp((sy - ini) / (fim - ini));
          const e = smooth(t);
          const ex = easeInOutCubic(clamp(t * 1.15));
          x = lerp(hx, mx, ex);
          // y interpolado NA TELA (não no documento): o E "vem junto" com a
          // rolagem, sem subir com a página antes de descer até a vaga
          // (antes da viagem colado no hero; depois, colado na vaga da seção 2)
          y = lerp(hy - ini, my - fim, e) + clamp(sy, ini, fim);
          tam = lerp(hr.width, mr.width, e) * (1 + 0.16 * Math.sin(Math.PI * t));
          pose = POSE.hero.map((v, k) => lerp(v, POSE.model[k], e));
        }
        const lev = levitacao(0);
        const g = giro(hero);
        const influencia = 1 - smooth(t);
        const intro = introIni !== null && movimento ? easeOutCubic(clamp((tempo - introIni) / 1.5)) : 1;
        alvo = {
          x: x + mouse.sx * 16 * influencia,
          y: y - lev.ty + mouse.sy * 10 * influencia,
          s: (tam / 176) * lerp(0.74, 1, intro),
          rx: pose[0] * DEG + lev.rx + mouse.sy * 0.2 * influencia,
          ry: pose[1] * DEG + lev.ry + mouse.sx * 0.38 * influencia + g.ry + Math.PI * 2 * easeInOutCubic(t),
          rz: pose[2] * DEG + lev.rz + 0.22 * Math.sin(Math.PI * t),
        };
        if (ab.ativa && abM < 1) {
          // no centro da tela, grande; depois voa até a vaga girando mais uma volta
          const tamA = Math.min(W * 0.5, H * 0.36);
          const chega = easeOutCubic(clamp(abT / 0.95));
          const centro = {
            x: W / 2,
            y: sy + H * 0.43 - 5 * Math.sin(tempo * 2.2) * chega,
            s: (tamA / 176) * lerp(0.62, 1, chega),
            rx: -7 * DEG + 0.12 * (1 - chega),
            ry: -12 * DEG + g.ry - Math.PI * 2,
            rz: 4 * DEG,
          };
          for (const k of Object.keys(alvo)) alvo[k] = lerp(centro[k], alvo[k], abM);
          telaAb.style.setProperty("--ab-ty", Math.round(H * 0.43 + tamA * 0.54 + 34) + "px");
        }
        barrasMontagem(hero, g.sep);
        const ys = alvo.y - sy;
        const tela = { top: ys - tam, bottom: ys + tam, left: alvo.x - tam, right: alvo.x + tam };
        hero.root.visible = naTela(tela, 120);
        if (hero.root.visible) {
          aplicar(hero, alvo, dt, primeiro || (ab.ativa && !ab.fim) ? 1000 : 10);
          hero.sombraMat.opacity = damp(hero.sombraMat.opacity, viajar() ? 0.9 * smooth(clamp((t - 0.55) / 0.45)) : 0, 6, dt);
          algum = true;
        } else hero.cur = null;
      }
      if (model) model.root.visible = false;
    }

    /* --- E próprio da seção 2 (celular / movimento reduzido) --- */
    if (model && !viajar()) {
      const r = model.rect();
      model.root.visible = naTela(r);
      if (model.root.visible) {
        const lev = levitacao(2);
        aplicar(
          model,
          {
            x: r.left + r.width / 2,
            y: r.top + sy + r.height / 2 - lev.ty,
            s: r.width / 176,
            rx: POSE.model[0] * DEG + lev.rx,
            ry: POSE.model[1] * DEG + lev.ry,
            rz: POSE.model[2] * DEG + lev.rz,
          },
          dt,
          1000
        );
        barrasMontagem(model, 0);
        model.sombraMat.opacity = 0.9;
        algum = true;
      } else model.cur = null;
    }

    /* --- E pequeno de cada plano --- */
    const trocandoPlano = !!gradePlanos?.classList.contains("troca");
    for (const p of planos) {
      const r = p.rect();
      p.root.visible = !trocandoPlano && naTela(r, 80);
      if (trocandoPlano) p.visto = false; // na volta, o E do plano escolhido entra girando de novo
      if (!p.root.visible) {
        p.cur = null;
        continue;
      }
      if (!p.visto && r.top < H * 0.92) {
        p.visto = true;
        p.entrada = tempo + p.i * 0.16;
      }
      const pe = !movimento ? 1 : p.entrada === null ? 0 : clamp((tempo - p.entrada) / 1.25);
      const s = (r.width / 176) * (movimento ? Math.max(0.0001, easeOutBack(pe, 1.4)) : 1);
      const g = giro(p);
      const sway = movimento ? 0.26 * Math.sin(tempo * 0.9 + p.i * 1.7) : 0;
      aplicar(
        p,
        {
          x: r.left + r.width / 2,
          y: r.top + sy + r.height / 2 - (movimento ? 70 * (1 - easeOutCubic(pe)) : 0),
          s,
          rx: POSE.plan[0] * DEG,
          ry: POSE.plan[1] * DEG + sway + g.ry - Math.PI * 1.5 * (1 - easeOutCubic(pe)),
          rz: POSE.plan[2] * DEG,
        },
        dt,
        1000
      );
      barrasMontagem(p, g.sep);
      algum = true;
    }

    /* --- o E do fecho --- */
    if (fecho) {
      const r = fecho.rect();
      fecho.root.visible = naTela(r);
      if (fecho.root.visible) {
        if (!fecho.visto && r.top < H * 0.85) {
          fecho.visto = true;
          fecho.entrada = tempo;
        }
        const pe = !movimento ? 1 : fecho.entrada === null ? 0 : clamp((tempo - fecho.entrada) / 1.6);
        const lev = levitacao(4, 9);
        const dentro = clamp(1 - Math.abs(r.top + r.height / 2 - H / 2) / H);
        aplicar(
          fecho,
          {
            x: r.left + r.width / 2 + mouse.sx * 12 * dentro,
            y: r.top + sy + r.height / 2 - lev.ty,
            s: (r.width / 176) * lerp(0.6, 1, easeOutCubic(pe)),
            rx: POSE.fecho[0] * DEG + lev.rx + mouse.sy * 0.18 * dentro,
            ry: POSE.fecho[1] * DEG + lev.ry + mouse.sx * 0.34 * dentro - Math.PI * 2 * (1 - easeOutCubic(pe)),
            rz: POSE.fecho[2] * DEG + lev.rz,
          },
          dt,
          1000
        );
        barrasMontagem(fecho, 0);
        algum = true;
      } else fecho.cur = null;
    }

    if (algum) {
      renderer.render(scene, camera);
      vazioAntes = false;
      if (primeiro) {
        primeiro = false;
        html.classList.add("gl");
      }
    } else if (!vazioAntes) {
      renderer.clear();
      vazioAntes = true;
    }
  }
  // Prepara tudo ANTES do 1º quadro: espera os shaders ficarem prontos (o navegador
  // compila em paralelo, sem travar a página) e faz um desenho de ensaio, que manda
  // as malhas e as texturas para a placa de vídeo. Só então o relógio da abertura
  // começa, então ela não "pula" nos primeiros quadros. Enquanto isso a tela de
  // entrada mostra a luz respirando. Com teto: se demorar demais, começa assim mesmo.
  let partiu = false;
  const partir = () => {
    if (partiu) return;
    partiu = true;
    try {
      renderer.render(scene, camera); // ensaio: nada aparece, o clear vem no mesmo instante
      renderer.clear();
    } catch (e) {}
    ultimo = performance.now();
    tempo = ultimo / 1000;
    requestAnimationFrame(quadro);
  };
  try {
    renderer.compileAsync(scene, camera).then(partir, partir);
  } catch (e) {
    partir();
  }
  setTimeout(partir, 2500);
  window.__e3d = { scene, camera, renderer, hero, todas }; // diagnóstico

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    html.classList.remove("gl", "gl-cedo", "abrindo");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    primeiro = true;
  });
}

/* ---------------- partida (no fim: todas as constantes já existem) ---------------- */
if (canvas && webglDisponivel()) {
  try {
    iniciar();
  } catch (err) {
    console.warn("[E 3D] desligado:", err);
    html.classList.remove("gl", "gl-cedo", "abrindo");
  }
} else html.classList.remove("gl-cedo", "abrindo");
