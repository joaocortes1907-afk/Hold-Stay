// Slider de imóveis no estilo "cards que abrem". Lê a lista PROPERTIES do script.js.
(() => {
  const sec = document.querySelector("#portfolio");
  if (!sec || typeof PROPERTIES === "undefined" || PROPERTIES.length < 2) return;
  const P = PROPERTIES, N = P.length, VIS = Math.min(4, N - 1), DURACAO = 7000;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DESC = "Gestão completa da Hold Stay: anúncio, hóspedes, limpeza e manutenção.";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const mod = (i) => ((i % N) + N) % N;
  const bg = (p) => (p.photo ? `url("${encodeURI(p.photo)}")` : "none");
  const svg = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICO = { prev: svg("m15 5-7 7 7 7"), next: svg("m9 5 7 7-7 7"), cta: svg("M7 17 17 7M8 7h9v9"), pausa: svg("M8 5v14M16 5v14"), toca: svg("M7 4l13 8-13 8z") };
  P.forEach((p) => p.photo && (new Image().src = p.photo)); // pré-carrega as fotos

  sec.innerHTML = `
  <div class="sl" role="region" aria-roledescription="carrossel" aria-label="Imóveis administrados pela Hold Stay">
    <div class="sl-base" aria-hidden="true"></div>
    <div class="sl-shade" aria-hidden="true"></div>
    <div class="sl-grow" aria-hidden="true"></div>
    <div class="wrap sl-in">
      <div class="sl-text">
        <span class="sl-bar" style="--i:0"></span>
        <h2 class="sl-kicker" style="--i:1">Imóveis que já administramos</h2>
        <h3 class="sl-title" style="--i:2"></h3>
        <p class="sl-desc" style="--i:3"></p>
        <div class="sl-actions" style="--i:4">
          <a class="sl-cta" target="_blank" rel="noopener noreferrer"><span class="sl-cta-ico">${ICO.cta}</span><span class="sl-cta-txt">Ver no Airbnb</span></a>
        </div>
      </div>
    </div>
    <div class="sl-rail"></div>
    <div class="sl-nav">
      <button class="sl-arrow" data-d="-1" type="button" aria-label="Imóvel anterior">${ICO.prev}</button>
      <button class="sl-arrow" data-d="1" type="button" aria-label="Próximo imóvel">${ICO.next}</button>
      <div class="sl-prog"><i></i></div>
      <span class="sl-count"></span>
      <button class="sl-pause" type="button"></button>
    </div>
  </div>`;

  const q = (s) => sec.querySelector(s);
  const el = { stage: q(".sl"), base: q(".sl-base"), grow: q(".sl-grow"), text: q(".sl-text"), title: q(".sl-title"), desc: q(".sl-desc"),
    cta: q(".sl-cta"), rail: q(".sl-rail"), bar: q(".sl-prog i"), count: q(".sl-count"), pause: q(".sl-pause") };
  let cur = 0, busy = false, t = 0;
  const pausa = { user: calmo, hover: false, foco: false, fora: true };

  const card = (i, extra = "") => `<button class="sl-card ${extra}" type="button" data-i="${i}" aria-label="Ver ${esc(P[i].title)}"><img src="${esc(P[i].photo || "")}" alt="" onerror="this.remove()"><span class="sl-card-t"><small>Gestão ativa</small><b>${esc(P[i].title)}</b></span></button>`;
  const pintaRail = () => (el.rail.innerHTML = Array.from({ length: VIS }, (_, k) => card(mod(cur + 1 + k))).join(""));
  const pintaTexto = (i) => {
    const p = P[i];
    el.title.textContent = p.title;
    el.desc.textContent = p.highlights && p.highlights.length ? p.highlights.join(" · ") : DESC;
    el.cta.href = p.url;
    el.cta.setAttribute("aria-label", `Ver ${p.title} no Airbnb (abre em nova aba)`);
    el.count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
  };
  const rotulo = () => {
    el.pause.innerHTML = pausa.user ? ICO.toca : ICO.pausa;
    el.pause.setAttribute("aria-label", pausa.user ? "Retomar troca automática" : "Pausar troca automática");
  };

  function mudar(novo, origem) {
    if (busy || novo === cur) return;
    busy = true; t = 0;
    el.bar.style.transform = "scaleX(0)";
    if (calmo) { cur = novo; el.base.style.backgroundImage = bg(P[novo]); pintaTexto(novo); pintaRail(); busy = false; return; }

    el.text.classList.add("out");
    const g = el.grow, r = el.stage.getBoundingClientRect();
    g.style.backgroundImage = bg(P[novo]);
    g.style.display = "block";
    let anim;
    if (origem) { // o card clicado se abre até virar o fundo
      const c = origem.getBoundingClientRect();
      anim = g.animate([
        { left: c.left - r.left + "px", top: c.top - r.top + "px", width: c.width + "px", height: c.height + "px", borderRadius: "22px" },
        { left: "0px", top: "0px", width: r.width + "px", height: r.height + "px", borderRadius: "0px" },
      ], { duration: 950, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" });
      origem.style.opacity = "0";
      if (origem === el.rail.firstElementChild) { // os outros cards deslizam para a esquerda
        const cs = el.rail.children, passo = cs[1] ? cs[1].offsetLeft - cs[0].offsetLeft : c.width + 20;
        el.rail.insertAdjacentHTML("beforeend", card(mod(cur + 1 + VIS), "nova"));
        el.rail.style.transition = "transform .95s cubic-bezier(.76,0,.24,1)";
        el.rail.style.transform = `translateX(${-passo}px)`;
      } else el.rail.classList.add("fade");
    } else { // sem card de origem (botão "anterior"): troca com fade
      g.style.cssText += "left:0;top:0;width:100%;height:100%";
      anim = g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "forwards" });
      el.rail.classList.add("fade");
    }
    setTimeout(() => { pintaTexto(novo); el.text.classList.remove("out"); }, origem ? 620 : 420);
    anim.finished.then(() => {
      cur = novo;
      el.base.style.backgroundImage = bg(P[novo]);
      anim.cancel();
      g.style.cssText = "";
      pintaTexto(novo);
      el.text.classList.remove("out");
      pintaRail();
      el.rail.style.transition = "none"; el.rail.style.transform = ""; void el.rail.offsetWidth; el.rail.style.transition = "";
      el.rail.classList.remove("fade");
      busy = false; t = 0;
    });
  }
  const proximo = () => mudar(mod(cur + 1), el.rail.firstElementChild);
  const anterior = () => mudar(mod(cur - 1), null);

  // cliques, teclado e deslizar o dedo
  el.stage.addEventListener("click", (e) => {
    const a = e.target.closest(".sl-arrow"), c = e.target.closest(".sl-card");
    if (a) return a.dataset.d === "1" ? proximo() : anterior();
    if (c) return mudar(+c.dataset.i, c);
    if (e.target.closest(".sl-pause")) { pausa.user = !pausa.user; rotulo(); }
  });
  el.stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") proximo(); if (e.key === "ArrowLeft") anterior(); });
  let x0 = null;
  el.stage.addEventListener("pointerdown", (e) => { x0 = e.pointerType === "mouse" ? null : e.clientX; });
  el.stage.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) dx < 0 ? proximo() : anterior();
  });

  // a troca automática pausa com o mouse em cima, com foco, fora da tela ou aba escondida
  el.stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pausa.hover = true; });
  el.stage.addEventListener("pointerleave", () => (pausa.hover = false));
  el.stage.addEventListener("focusin", () => (pausa.foco = true));
  el.stage.addEventListener("focusout", () => (pausa.foco = false));
  new IntersectionObserver(([e]) => (pausa.fora = !e.isIntersecting), { threshold: 0.35 }).observe(el.stage);

  let ultimo = performance.now();
  (function tick(agora) {
    requestAnimationFrame(tick);
    const dt = Math.min(100, agora - ultimo); ultimo = agora;
    if (busy || document.hidden || Object.values(pausa).some(Boolean)) return;
    t += dt;
    el.bar.style.transform = `scaleX(${Math.min(1, t / DURACAO)})`;
    if (t >= DURACAO) proximo();
  })(ultimo);

  el.base.style.backgroundImage = bg(P[0]);
  pintaTexto(0); pintaRail(); rotulo();
})();