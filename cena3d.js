// Fundo 3D (Three.js): cidade minimalista nas cores da Hold Stay, que acompanha a rolagem
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const LUZ = 1; // brilho geral: aumente se achar escuro, diminua se achar claro
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = innerWidth < 768;
const html = document.documentElement;
const C = (h) => new THREE.Color(h);
const NOITE = C("#8FB4FF");

// "clima" de cada seção: [céu e neblina, prédios, noite (0 a 1), arco, alcance da neblina]
const CLIMA = {
  light: [
    ["#FFBC01", "#CC9200", 0, "#FFFEE9", 230],
    ["#FFFEE9", "#2E7DE6", 0, "#FFBC01", 320],
    ["#2E7DE6", "#103770", 0.3, "#FFBC01", 300],
    ["#FFFEE9", "#2E7DE6", 0, "#FFBC01", 320],
    ["#1B5BB8", "#0C2146", 0.6, "#FFBC01", 300],
    ["#FFBC01", "#CC9200", 0, "#FFFEE9", 230],
  ],
  dark: [
    ["#08162E", "#1B5BB8", 1, "#FFBC01", 340],
    ["#0C2146", "#1B5BB8", 1, "#FFBC01", 340],
    ["#16438C", "#0C2146", 1, "#FFBC01", 320],
    ["#0C2146", "#1B5BB8", 1, "#FFBC01", 340],
    ["#0F2D5C", "#0C2146", 1, "#FFBC01", 320],
    ["#08162E", "#1B5BB8", 1, "#FFBC01", 340],
  ],
};
for (const t in CLIMA)
  CLIMA[t] = CLIMA[t].map(([bg, bld, noite, arco, far]) => ({ bg: C(bg), bld: C(bld), noite, arco: C(arco), far }));
const secoes = [".hero", "#beneficios", "#portfolio", "#como-funciona", "#quem-somos", "#contato"].map((s) => document.querySelector(s));

// ----- cena, câmera e luzes -----
const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: "low-power" });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.75));
const cv = renderer.domElement;
cv.id = "cena3d";
cv.setAttribute("aria-hidden", "true");
document.body.prepend(cv);

const scene = new THREE.Scene();
scene.background = C("#FFBC01");
scene.fog = new THREE.Fog("#FFBC01", 60, 230);
const cam = new THREE.PerspectiveCamera(38, 1, 1, 700);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffbc01, 2);
const sol = new THREE.DirectionalLight(0xfff1c2, 1.8);
sol.position.set(-90, 140, 70);
scene.add(hemi, sol);

// ----- prédios: janelas desenhadas por shader (acendem à noite) -----
const U = { uNoite: { value: 0 } };
const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 });
mat.onBeforeCompile = (s) => {
  s.uniforms.uNoite = U.uNoite;
  s.vertexShader = s.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vW;\nvarying vec3 vN;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nmat4 im = modelMatrix * instanceMatrix;\nvW = (im * vec4(transformed, 1.0)).xyz;\nvN = normalize(mat3(im) * normal);");
  s.fragmentShader = s.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform float uNoite;\nvarying vec3 vW;\nvarying vec3 vN;\nfloat h21(vec2 p){return fract(sin(dot(p, vec2(12.9898, 78.233)) ) * 43758.5453);}")
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      vec2 g = vec2((vW.x + vW.z) / 2.6, vW.y / 3.4);
      vec2 f = fract(g);
      float vidro = step(0.18, f.x) * step(f.x, 0.82) * step(0.28, f.y) * step(f.y, 0.78) * (1.0 - step(0.5, abs(vN.y)));
      float acesa = step(0.72, h21(floor(g) + floor(vW.x * 0.1)));
      totalEmissiveRadiance += vidro * (acesa * uNoite * vec3(1.0, 0.72, 0.12) * 1.6 + (1.0 - uNoite) * vec3(0.9, 0.95, 1.0) * 0.1);`);
};

const N = mobile ? 15 : 21, passo = 12;
const geo = new THREE.BoxGeometry(1, 1, 1);
geo.translate(0, 0.5, 0);
const torres = new THREE.InstancedMesh(geo, mat, N * N);
torres.frustumCulled = false;
let sem = 7;
const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), cor = new THREE.Color();
let k = 0;
for (let i = 0; i < N; i++)
  for (let j = 0; j < N; j++) {
    if (i % 5 === 2 || j % 5 === 2) continue; // avenidas
    const x = (i - N / 2) * passo + (rnd() - 0.5) * 3, z = (j - N / 2) * passo + (rnd() - 0.5) * 3;
    const d = Math.hypot(x, z);
    if (d < 30) continue; // praça no centro, onde fica o arco
    const f = Math.max(0.25, 1.15 - d / (N * passo * 0.5));
    const h = 8 + Math.pow(rnd(), 2.2) * 70 * f;
    v.set(x, 0, z);
    sc.set(6 + rnd() * 4, h, 6 + rnd() * 4);
    torres.setMatrixAt(k, m4.compose(v, q, sc));
    torres.setColorAt(k, cor.setScalar(0.82 + rnd() * 0.3));
    k++;
  }
torres.count = k;
scene.add(torres);

// chão e arco (referência ao arco da logo)
const chao = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial());
chao.rotation.x = -Math.PI / 2;
chao.position.y = -0.05;
scene.add(chao);
const arcoMat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0 });
const arco = new THREE.Mesh(new THREE.TorusGeometry(22, 1.5, 24, 100, Math.PI), arcoMat);
scene.add(arco);

// trajeto da câmera ao longo da rolagem (posição e ponto para onde ela olha)
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const trilho = new THREE.CatmullRomCurve3([V(0, 110, 190), V(80, 70, 120), V(35, 26, 60), V(-45, 34, 70), V(-80, 50, 0), V(0, 90, 160)]);
const foco = new THREE.CatmullRomCurve3([V(0, 30, 0), V(0, 28, 0), V(-10, 22, -20), V(10, 24, -10), V(0, 20, 0), V(0, 30, 0)]);
const olhar = new THREE.Vector3();
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
if (!calmo)
  addEventListener("pointermove", (e) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

// ----- desenho de cada quadro -----
const cur = { bg: C("#FFBC01"), bld: C("#CC9200"), arco: C("#FFFEE9"), noite: 0, far: 230 };
const clima = () => {
  const lista = CLIMA[html.dataset.tema === "dark" ? "dark" : "light"];
  let i = 0;
  secoes.forEach((el, n) => { if (el && el.getBoundingClientRect().top <= innerHeight * 0.5) i = n; });
  return lista[i];
};
let tempo = 0;
function desenhar(dt, instante) {
  const T = clima();
  const kk = instante ? 1 : 1 - Math.exp(-dt * 2.2);
  cur.bg.lerp(T.bg, kk); cur.bld.lerp(T.bld, kk); cur.arco.lerp(T.arco, kk);
  cur.noite += (T.noite - cur.noite) * kk;
  cur.far += (T.far - cur.far) * kk;

  scene.background.copy(cur.bg);
  scene.fog.color.copy(cur.bg);
  scene.fog.far = cur.far;
  mat.color.copy(cur.bld);
  chao.material.color.copy(cur.bg).lerp(cur.bld, 0.2);
  arcoMat.color.copy(cur.arco);
  arcoMat.emissive.copy(cur.arco).multiplyScalar(0.25 + 0.5 * cur.noite);
  hemi.color.set(0xffffff).lerp(NOITE, cur.noite);
  hemi.groundColor.copy(cur.bg);
  sol.color.set(0xfff1c2).lerp(NOITE, cur.noite);
  hemi.intensity = (2 - 0.9 * cur.noite) * LUZ;
  sol.intensity = (1.8 - cur.noite) * LUZ;
  U.uNoite.value = cur.noite;

  const p = calmo ? 0 : Math.min(1, Math.max(0, scrollY / Math.max(1, html.scrollHeight - innerHeight)));
  const pos = trilho.getPoint(p), alvo = foco.getPoint(p);
  if (!calmo) {
    mouse.x += (mouse.tx - mouse.x) * kk; mouse.y += (mouse.ty - mouse.y) * kk;
    pos.x += mouse.x * 12; pos.y -= mouse.y * 6;
  }
  const kc = instante ? 1 : 1 - Math.exp(-dt * 3);
  cam.position.lerp(pos, kc);
  olhar.lerp(alvo, kc);
  cam.lookAt(olhar);
  arco.rotation.y = calmo ? 0.4 : tempo * 0.12;
  renderer.render(scene, cam);
}

function medir() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.fov = w / h < 1 ? 58 : 38; // em tela vertical (celular) abre mais o ângulo
  cam.updateProjectionMatrix();
}
medir();
let rt;
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { medir(); if (calmo) desenhar(1, true); }, 120); });

desenhar(1, true);
html.classList.add("has-3d"); // só liga o visual 3D se tudo carregou direito

if (calmo) {
  // "reduzir movimento": a câmera não anda, só as cores acompanham a seção
  let pend = false;
  const redesenhar = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; desenhar(1, true); }); };
  addEventListener("scroll", redesenhar, { passive: true });
  new MutationObserver(redesenhar).observe(html, { attributes: true, attributeFilter: ["data-tema"] });
} else {
  let t0 = performance.now();
  const loop = (agora) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (agora - t0) / 1000);
    t0 = agora;
    if (document.hidden) return;
    tempo += dt;
    desenhar(dt, false);
  };
  requestAnimationFrame(loop);
}