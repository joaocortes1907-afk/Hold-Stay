// Slider no topo do site: a foto de fundo troca e os cards "se abrem". Lê a lista PROPERTIES do script.js.
(() => {
  const sec = document.querySelector(".hero");
  if (!sec || typeof PROPERTIES === "undefined") return;

  const ABERTURA = "public/img/imovel sessao 1.jpeg"; // foto de abertura (deixe "" para usar só os imóveis)
  const P = (ABERTURA ? [{ title: "Hold Stay", photo: ABERTURA }] : []).concat(PROPERTIES);
  const N = P.length;
  if (N < 2) return;

  const VIS = Math.min(4, N - 1), DURACAO = 7000;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const mod = (i) => ((i % N) + N) % N;
  const bg = (p) => (p.photo ? `url("${encodeURI(p.photo)}")` : "none");
  const svg = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICO = { prev: svg("m15 5-7 7 7 7"), next: svg("m9 5 7 7-7 7"), pausa: svg("M8 5v14M16 5v14"), toca: svg("M7 4l13 8-13 8z") };
  P.forEach((p) => p.photo && (new Image().src = p.photo)); // pré-carrega as fotos

  // camadas do slider, criadas dentro da seção do topo
  const mk = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; };
  const base = mk("hh-base"), grow = mk("hh-grow"), rail = mk("sl-rail");
  const nav = mk("sl-nav", `
    <button class="sl-arrow" data-d="-1" type="button" aria-label="Foto anterior">${ICO.prev}</button>
    <button class="sl-arrow" data-d="1" type="button" aria-label="Próxima foto">${ICO.next}</button>
    <div class="sl-prog"><i></i></div>
    <button class="sl-pause" type="button"></button>`);
  base.setAttribute("aria-hidden", "true");
  grow.setAttribute("aria-hidden", "true");
  sec.prepend(base, grow);
  sec.append(rail, nav);
  sec.classList.add("hh");

  const bar = nav.querySelector(".sl-prog i"), pausaBtn = nav.querySelector(".sl-pause");
  let cur = 0, busy = false, t = 0;
  const pausa = { user: calmo, hover: false, foco: false, fora: true };

  const card = (i, extra = "") => `<button class="sl-card ${extra}" type="button" data-i="${i}" aria-label="Ver foto: ${esc(P[i].title)}"><img src="${esc(P[i].photo || "")}" alt="" onerror="this.remove()"><span class="sl-card-t"><small>Gestão ativa</small><b>${esc(P[i].title)}</b></span></button>`;
  const pintaRail = () => (rail.innerHTML = Array.from({ length: VIS }, (_, k) => card(mod(cur + 1 + k))).join(""));
  const rotulo = () => {
    pausaBtn.innerHTML = pausa.user ? ICO.toca : ICO.pausa;
    pausaBtn.setAttribute("aria-label", pausa.user ? "Retomar troca automática" : "Pausar troca automática");
  };

  function mudar(novo, origem) {
    if (busy || novo === cur) return;
    busy = true; t = 0;
    bar.style.transform = "scaleX(0)";
    if (calmo) { cur = novo; base.style.backgroundImage = bg(P[novo]); pintaRail(); busy = false; return; }

    const r = sec.getBoundingClientRect();
    grow.style.backgroundImage = bg(P[novo]);
    grow.style.display = "block";
    let anim;
    if (origem) { // o card clicado se abre até virar o fundo
      const c = origem.getBoundingClientRect();
      anim = grow.animate([
        { left: c.left - r.left + "px", top: c.top - r.top + "px", width: c.width + "px", height: c.height + "px", borderRadius: "22px" },
        { left: "0px", top: "0px", width: r.width + "px", height: r.height + "px", borderRadius: "0px" },
      ], { duration: 950, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" });
      origem.style.opacity = "0";
      if (origem === rail.firstElementChild) { // os outros cards deslizam para a esquerda
        const cs = rail.children, passo = cs[1] ? cs[1].offsetLeft - cs[0].offsetLeft : c.width + 20;
        rail.insertAdjacentHTML("beforeend", card(mod(cur + 1 + VIS), "nova"));
        rail.style.transition = "transform .95s cubic-bezier(.76,0,.24,1)";
        rail.style.transform = `translateX(${-passo}px)`;
      } else rail.classList.add("fade");
    } else { // botão "anterior": troca com fade
      grow.style.cssText += "left:0;top:0;width:100%;height:100%";
      anim = grow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "forwards" });
      rail.classList.add("fade");
    }
    anim.finished.then(() => {
      cur = novo;
      base.style.backgroundImage = bg(P[novo]);
      anim.cancel();
      grow.style.cssText = "";
      pintaRail();
      rail.style.transition = "none"; rail.style.transform = ""; void rail.offsetWidth; rail.style.transition = "";
      rail.classList.remove("fade");
      busy = false; t = 0;
    });
  }
  const proximo = () => mudar(mod(cur + 1), rail.firstElementChild);
  const anterior = () => mudar(mod(cur - 1), null);

  // cliques, teclado e deslizar o dedo
  sec.addEventListener("click", (e) => {
    const a = e.target.closest(".sl-arrow"), c = e.target.closest(".sl-card");
    if (a) return a.dataset.d === "1" ? proximo() : anterior();
    if (c) return mudar(+c.dataset.i, c);
    if (e.target.closest(".sl-pause")) { pausa.user = !pausa.user; rotulo(); }
  });
  sec.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") proximo(); if (e.key === "ArrowLeft") anterior(); });
  let x0 = null;
  sec.addEventListener("pointerdown", (e) => { x0 = e.pointerType === "mouse" ? null : e.clientX; });
  sec.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) dx < 0 ? proximo() : anterior();
  });

  // a troca automática pausa com o mouse em cima, com foco, fora da tela ou aba escondida
  sec.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pausa.hover = true; });
  sec.addEventListener("pointerleave", () => (pausa.hover = false));
  sec.addEventListener("focusin", () => (pausa.foco = true));
  sec.addEventListener("focusout", () => (pausa.foco = false));
  new IntersectionObserver(([e]) => (pausa.fora = !e.isIntersecting), { threshold: 0.35 }).observe(sec);

  let ultimo = performance.now();
  (function tick(agora) {
    requestAnimationFrame(tick);
    const dt = Math.min(100, agora - ultimo); ultimo = agora;
    if (busy || document.hidden || Object.values(pausa).some(Boolean)) return;
    t += dt;
    bar.style.transform = `scaleX(${Math.min(1, t / DURACAO)})`;
    if (t >= DURACAO) proximo();
  })(ultimo);

  base.style.backgroundImage = bg(P[0]);
  pintaRail(); rotulo();
})();