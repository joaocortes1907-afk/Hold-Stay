// ===== CONFIGURAÇÃO (troque pelos dados reais) =====
const SITE = {
  whatsapp: "5594991359550",   // WhatsApp que recebe as mensagens (só números: 55 + DDD + número)
  email: "contato@holdstay.com.br",
  instagram: "hold.stay",
  leadsEmail: "",              // opcional: e-mail que recebe uma cópia de cada formulário (via FormSubmit)
};

// Imóveis administrados. Preencha título, características e foto (caminho em /img).
const PROPERTIES = [
  { code: "yvy711",  title: "Imóvel YVY Home 1",    highlights: [], photo: "public/img/imovel-1.avif", url: "https://www.airbnb.com.br/h/yvy711" },
  { code: "yvy311",  title: "Imóvel YVY Home 2",    highlights: [], photo: "public/img/imovel-2.avif", url: "https://www.airbnb.com.br/h/yvy311" },
  { code: "you2245", title: "Imóvel YOU By Fama 1", highlights: [], photo: "public/img/imovel-3.avif", url: "https://www.airbnb.com.br/h/you2245" },
  { code: "yvy312",  title: "Imóvel YVY Home 3",    highlights: [], photo: "public/img/imovel-4.avif", url: "https://www.airbnb.com.br/h/yvy312" },
  { code: "yvy318",  title: "Imóvel YVY Home 4",    highlights: [], photo: "public/img/imovel-5.avif", url: "https://www.airbnb.com.br/h/yvy318" },
  { code: "yvy418",  title: "Imóvel YVY Home 5",    highlights: [], photo: "public/img/imovel-6.avif", url: "https://www.airbnb.com.br/h/yvy418" },
  { code: "yvy214",  title: "Imóvel YVY Home 6",    highlights: [], photo: "public/img/imovel-7.avif", url: "https://www.airbnb.com.br/h/yvy214" },
];

const $ = (s, r = document) => r.querySelector(s);
const wa = (t) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t)}`;
const IG = `https://instagram.com/${SITE.instagram}`;

// ===== Links de contato =====
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa)));
document.querySelectorAll("[data-mail]").forEach((a) => {
  a.href = `mailto:${SITE.email}`;
  if (a.dataset.mailText !== undefined) a.textContent = SITE.email;
});
document.querySelectorAll("[data-ig]").forEach((a) => {
  a.href = IG;
  if (a.dataset.igText !== undefined) a.textContent = "@" + SITE.instagram;
});
const year = $("#year"); if (year) year.textContent = new Date().getFullYear();

// ===== Portfólio =====
const track = $("#track");
if (track) {
  $("#count").textContent = PROPERTIES.length;
  const house = '<svg class="ico big" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-7h6v7"/></svg>';
  track.innerHTML = PROPERTIES.map((p) => `
    <article class="card prop">
      <div class="prop-img">${p.photo ? `<img src="${p.photo}" alt="${p.title}" loading="lazy">` : house}<span class="badge">Gestão ativa</span></div>
      <div class="prop-body">
        <h3>${p.title}</h3>
        ${p.highlights.length ? `<ul class="tags">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>` : ""}
        <a class="btn btn-sun" href="${p.url}" target="_blank" rel="noopener noreferrer">Ver no Airbnb</a>
      </div>
    </article>`).join("");
  $("#prev").onclick = () => track.scrollBy({ left: -344, behavior: "smooth" });
  $("#next").onclick = () => track.scrollBy({ left: 344, behavior: "smooth" });
}

// ===== Formulário (abre o WhatsApp em outra aba e o site continua aberto) =====
const form = $("#lead-form");
if (form) {
  const TYPES = { casa: "uma casa", studio_loft: "um studio/loft", apartamento: "um apartamento", outro: "um imóvel" };
  const LABELS = { casa: "Casa", studio_loft: "Studio/Loft", apartamento: "Apartamento", outro: "Outro" };

  const maskPhone = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (!d) return "";
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const validPhone = (v) => {
    const d = v.replace(/\D/g, "");
    return (d.length === 10 || d.length === 11) && +d.slice(0, 2) >= 11 && (d.length === 10 || d[2] === "9");
  };

  const rules = {
    full_name: (v) => v.trim().length >= 3 || "Informe seu nome completo",
    phone: (v) => validPhone(v) || "Informe um telefone válido com DDD",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Informe um e-mail válido",
    property_type: (v) => !!v || "Selecione o tipo do imóvel",
    lgpd_consent: (v) => v === true || "É necessário aceitar a Política de Privacidade",
  };
  const value = (name) => (name === "lgpd_consent" ? form.elements[name].checked : form.elements[name].value);

  function check(name) {
    const r = rules[name](value(name));
    const msg = r === true ? "" : r;
    $(`[data-err="${name}"]`).textContent = msg;
    const box = $(`[data-err="${name}"]`).closest(".field");
    if (box) box.classList.toggle("invalid", !!msg);
    return !msg;
  }

  form.elements.phone.addEventListener("input", (e) => (e.target.value = maskPhone(e.target.value)));
  Object.keys(rules).forEach((name) => {
    const els = form.querySelectorAll(`[name="${name}"]`);
    els.forEach((el) => el.addEventListener(el.type === "radio" || el.type === "checkbox" ? "change" : "input", () => check(name)));
    els.forEach((el) => el.addEventListener("blur", () => check(name)));
  });

  function showSuccess(url, aberto) {
    const temEmail = !!SITE.leadsEmail;
    $("#success h3").textContent = temEmail ? "Recebemos seus dados!" : "Falta só um passo!";
    $("#success p").textContent = aberto
      ? "Abrimos o WhatsApp em outra aba para você falar direto com a nossa equipe. É só enviar a mensagem."
      : "Toque no botão abaixo para abrir o WhatsApp e enviar a mensagem para a nossa equipe.";
    const botao = $("#success-wa");
    botao.href = url;
    botao.hidden = false;
    botao.textContent = aberto ? "Abrir o WhatsApp de novo" : "Abrir o WhatsApp";
    form.hidden = true;
    $("#success").hidden = false;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!Object.keys(rules).map(check).every(Boolean)) return;

    const data = {
      full_name: form.elements.full_name.value.trim(),
      phone: form.elements.phone.value,
      email: form.elements.email.value.trim(),
      property_type: form.elements.property_type.value,
      website: form.elements.website.value, // campo escondido anti-spam
    };
    if (data.website) { form.hidden = true; $("#success").hidden = false; return; } // robô: finge que deu certo

    const msg = `Olá! Sou ${data.full_name}, acabei de preencher o formulário no site. Tenho ${TYPES[data.property_type]} e quero saber mais sobre a gestão da Hold Stay.\n\nTelefone: ${data.phone}\nE-mail: ${data.email}`;
    const url = wa(msg);

    // abre o WhatsApp em outra aba (precisa ser direto no clique, senão o navegador bloqueia)
    const aberto = window.open(url, "_blank");

    // cópia por e-mail em segundo plano, só se leadsEmail estiver preenchido
    if (SITE.leadsEmail) {
      fetch(`https://formsubmit.co/ajax/${SITE.leadsEmail}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Novo lead: ${data.full_name}`,
          _template: "table",
          _captcha: "false",
          Nome: data.full_name,
          WhatsApp: data.phone,
          email: data.email,
          Tipo_do_imovel: LABELS[data.property_type],
        }),
      }).catch(() => {});
    }

    showSuccess(url, !!aberto);
  });
}

// ===== Animações =====
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;

  // linha amarela de progresso da rolagem, embaixo da navbar
    const barra = $(".nav");
  const progresso = () =>
    barra.style.setProperty("--p", (raiz.scrollTop / ((raiz.scrollHeight - raiz.clientHeight) || 1)).toFixed(3));
  addEventListener("scroll", progresso, { passive: true });
  progresso();

  if (calmo) return; // quem pede "reduzir movimento" no sistema não vê as animações abaixo

  // contador do selo "imóveis com gestão ativa"
  const num = $("#count");
  if (num) {
    const alvo = parseInt(num.textContent, 10) || 0;
    let t0;
    const passo = (t) => {
      t0 = t0 ?? t;
      const p = Math.min((t - t0) / 1000, 1);
      num.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    };
    num.textContent = "0";
    requestAnimationFrame(passo);
  }

  // elementos que aparecem suavemente ao rolar a página
  if (!("IntersectionObserver" in window)) return;
  raiz.classList.add("js");
  const io = new IntersectionObserver(
    (itens) =>
      itens.forEach((i) => {
        if (!i.isIntersecting) return;
        const el = i.target;
        io.unobserve(el);
        el.classList.add("in");
        setTimeout(() => el.classList.remove("reveal", "in"), 1300 + (parseFloat(el.style.getPropertyValue("--d")) || 0) * 1000);
      }),
    { threshold: 0.15 }
  );
  ["section:not(.hero) h2", ".steps li", ".grid4 .card", ".track", ".about-art", ".about-text > *", ".contact-grid > div", ".channels > *", ".foot > *"]
    .forEach((sel) =>
      document.querySelectorAll(sel).forEach((el, i) => {
        el.classList.add("reveal");
        el.style.setProperty("--d", (i % 4) * 0.1 + "s");
        io.observe(el);
      })
    );
})();

// ===== Modo claro / escuro =====
(() => {
  const html = document.documentElement, btn = $("#tema-btn");
  if (!btn) return;
  const guardado = () => { try { return localStorage.getItem("tema"); } catch (e) { return null; } };
  const sync = () => {
    const escuro = html.dataset.tema === "dark";
    btn.setAttribute("aria-pressed", escuro);
    btn.setAttribute("aria-label", escuro ? "Mudar para o modo claro" : "Mudar para o modo escuro");
  };
  const aplicar = (tema) => {
    html.classList.add("troca"); // deixa a mudança de cores suave
    html.dataset.tema = tema;
    setTimeout(() => html.classList.remove("troca"), 450);
    sync();
  };
  btn.addEventListener("click", () => {
    const novo = html.dataset.tema === "dark" ? "light" : "dark";
    aplicar(novo);
    try { localStorage.setItem("tema", novo); } catch (e) {}
  });
  // enquanto a pessoa não escolher, acompanha o modo do sistema
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!guardado()) aplicar(e.matches ? "dark" : "light");
  });
  sync();
})();

// ===== Fundo animado: orla de Palmas, ponte Siqueira Campos e as torres ao longe =====
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = Math.round, W = 2800, c = W / 2;
  const sorteio = (s) => { s = s * 9973 + 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const svg = (h, corpo) => `<svg class="cn" viewBox="0 0 ${W} ${h}" aria-hidden="true">${corpo}</svg>`;

  // ao fundo: morros baixos e o grupo de torres de Palmas, do outro lado do lago
  function torres(seed) {
    const r = sorteio(seed), h = 260, hor = h - 84;
    let d = `M0 ${hor + 20}`, b = "", l = "";
    for (let x = 0; x < W; x += 260) d += `Q${x + 130} ${n(hor - 60 + r() * 40)} ${x + 260} ${hor + 20}`;
    d += `V${h}H0Z`;
    const torre = (x, w, vis) => {
      const y = n(hor - vis), hh = n(vis + 24);
      b += `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${hh}"/><rect fill="url(#w${seed})" x="${n(x)}" y="${y}" width="${n(w)}" height="${hh}"/>`;
      if (vis > 100) b += `<rect x="${n(x + w / 2 - 1)}" y="${y - 18}" width="2" height="18"/>`;
      if (r() < 0.6)
        for (let k = 0; k < 2; k++) {
          const wx = n((x + 4 + r() * (w - 14)) / 14) * 14 + 4, wy = n((hor - vis + 8 + r() * (vis - 22)) / 18) * 18 + 5;
          if (wx > x + 2 && wx + 6 < x + w - 2 && wy > y + 2 && wy + 8 < hor)
            l += `<rect class="lit" x="${wx}" y="${wy}" width="6" height="8"/>`;
        }
    };
    for (let x = c + 120, i = 0; x < c + 540; i++) { // grupo principal, à direita
      const w = 28 + r() * 22;
      torre(x, w, 40 + r() * 60 + (i === 3 || i === 6 ? 25 : 0));
      x += w + 3 + r() * 9;
    }
    for (let x = c - 820, i = 0; i < 4; i++) { // grupo pequeno, à esquerda
      const w = 26 + r() * 18;
      torre(x, w, 28 + r() * 38);
      x += w + 6 + r() * 10;
    }
    const def = `<defs><pattern id="w${seed}" width="14" height="18" patternUnits="userSpaceOnUse"><rect class="jan" x="4" y="5" width="6" height="8"/></pattern></defs>`;
    return svg(h, `${def}<path d="${d}"/>${b}${l}`);
  }

  // poucos blocos baixos, bem espaçados
  function baixos(seed) {
    const r = sorteio(seed + 7), h = 200, hor = h - 84;
    let b = "";
    for (let x = 40 + r() * 100; x < W; x += 150 + r() * 220) {
      const w = 44 + r() * 56, vis = 12 + r() * 22;
      b += `<rect x="${n(x)}" y="${n(hor - vis)}" width="${n(w)}" height="${n(vis + 24)}"/>`;
      if (r() < 0.5) b += `<rect x="${n(x + 6)}" y="${n(hor - vis - 8)}" width="${n(w - 12)}" height="8"/>`;
    }
    return svg(h, b);
  }

  // lago + ponte Siqueira Campos (tabuleiro longo e baixo, pilares, vão central elevado, postes altos)
  function lago(seed) {
    const r = sorteio(seed + 50);
    const topo = (x) => {
      const t = Math.min(1, Math.max(0, (x - (c - 300)) / 600));
      return (1 - t) ** 2 * 40 + 2 * (1 - t) * t * 8 + t * t * 40;
    };
    let rip = "", pil = "", pos = "";
    for (let x = -120; x < W + 120; x += 90)
      rip += `<rect x="${n(x + r() * 40)}" y="${n(56 + r() * 48)}" width="${n(30 + r() * 40)}" height="3" rx="1.5"/>`;
    for (let x = 40; x < W; x += 70) {
      const yb = topo(x) + 6;
      pil += `<rect x="${x}" y="${n(yb)}" width="5" height="${n(74 - yb)}"/>`;
    }
    for (let x = 100; x < W; x += 150) {
      const yt = topo(x);
      pos += `<rect x="${x}" y="${n(yt - 26)}" width="2.4" height="26"/><rect x="${x}" y="${n(yt - 26)}" width="10" height="2.4"/><circle class="halo" cx="${x + 9}" cy="${n(yt - 22)}" r="9"/><circle class="lamp" cx="${x + 9}" cy="${n(yt - 22)}" r="2.8"/>`;
    }
    const base = `<rect class="agua" y="48" width="${W}" height="62"/><g class="ponte"><path d="M0 46H${c - 300}Q${c} 14 ${c + 300} 46H${W}V40H${c + 300}Q${c} 8 ${c - 300} 40H0Z"/>${pil}${pos}</g>`;
    // as marolas ficam numa camada separada, que anda pela placa de vídeo (sem redesenhar)
    return svg(110, base) + `<div class="marola">${svg(110, `<g class="rip">${rip}</g>`)}</div>`;
  }

  // orla: calçadão de areia, palmeiras, quiosques e postes
  function orla(seed) {
    const r = sorteio(seed + 90), base = 80;
    let d = `M0 ${base}`, tr = "", fo = "", qq = "", pt = "";
    for (let x = 0; x < W; x += 200) d += `Q${x + 100} ${base - 10} ${x + 200} ${base}`;
    d += "V110H0Z";
    for (let x = 50; x < W; x += 120 + r() * 130) {
      const h = 28 + r() * 18, cx = x + 3, cy = base - h;
      tr += `<path d="M${n(x)} ${base}Q${n(x + 9)} ${n(base - h / 2)} ${cx} ${n(cy)}"/>`;
      [-165, -125, -90, -55, -15, 15, 165].forEach((a) => {
        const L = 24 + r() * 8, s = Math.abs(a) > 90 ? -1 : 1;
        fo += `<path transform="translate(${cx} ${n(cy)}) rotate(${a}) scale(1 ${s})" d="M0 0Q${n(L / 2)} ${n(-L / 5)} ${n(L)} ${n(L / 6)}Q${n(L / 2)} ${n(-L / 12)} 0 0Z"/>`;
      });
    }
    for (let x = 160 + r() * 100; x < W; x += 330 + r() * 260)
      qq += `<rect class="qc" x="${n(x)}" y="${base - 18}" width="38" height="18"/><path class="qt" d="M${n(x - 5)} ${base - 18}L${n(x + 19)} ${base - 30}L${n(x + 43)} ${base - 18}Z"/>`;
    for (let x = 100; x < W; x += 210)
      pt += `<rect x="${x}" y="${base - 28}" width="2.5" height="28"/><circle class="halo" cx="${x + 1}" cy="${base - 30}" r="9"/><circle class="lamp" cx="${x + 1}" cy="${base - 30}" r="3.2"/>`;
    return svg(110, `<path class="areia" d="${d}"/><g class="tronco">${tr}</g><g class="fo">${fo}</g>${qq}<g class="pts">${pt}</g>`);
  }

  const andorinha = "M0 10Q9 1 18 9Q25 4 33 11Q24 8 18 14Q9 8 0 10Z";
  const par = (top, dur, atraso) =>
    `<svg class="par" style="top:${top}px;animation-duration:${dur}s;animation-delay:${atraso}s" viewBox="0 0 70 24"><path d="${andorinha}"/><path transform="translate(38 6) scale(.8)" d="${andorinha}"/></svg>`;
  const ceu =
    '<div class="sol"></div>' +
    '<i class="nuvem" style="top:150px;width:110px;animation-duration:80s;animation-delay:-20s"></i>' +
    '<i class="nuvem" style="top:260px;width:80px;animation-duration:110s;animation-delay:-70s"></i>' +
    par(90, 60, -15) + par(210, 75, -50);

  // seção e "semente" do desenho (cada seção ganha um arranjo um pouco diferente)
  const alvos = [[".hero", 3], ["#beneficios", 5], ["#como-funciona", 11], ["#quem-somos", 14], ["#contato", 17]];
  const secs = [], camadas = [];

  alvos.forEach(([sel, seed]) => {
    const sec = document.querySelector(sel);
    if (!sec) return;
    const i = secs.push(sec) - 1;
    const fundo = document.createElement("div");
    fundo.className = "fundo";
    fundo.setAttribute("aria-hidden", "true");
    // sx = quanto desliza de lado ao rolar; sub = quanto sobe ao entrar na tela
    const nova = (cls, html, sx, sub) => {
      const d = document.createElement("div");
      d.className = "camada " + cls;
      d.innerHTML = html;
      fundo.appendChild(d);
      camadas.push({ d, i, sx, sub, ceu: cls === "ceu" });
    };
    if (sel === ".hero") nova("ceu", ceu, 0, 0);
    nova("tras", torres(seed), 0.04, 60);
    nova("frente", baixos(seed), -0.08, 90);
    nova("lago", lago(seed), 0.06, 40);
    nova("orla", orla(seed), -0.14, 30);
    sec.prepend(fundo);
  });

  if (calmo) return; // quem pede "reduzir movimento" vê tudo parado

  // posições das seções ficam guardadas: durante a rolagem não se mede nada (isso deixava travado)
  let geo = [];
  const medir = () => {
    const y0 = scrollY;
    geo = secs.map((s) => { const r = s.getBoundingClientRect(); return { top: r.top + y0, h: r.height }; });
  };
  const entre = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  function atualizar() {
    const vh = innerHeight, y0 = scrollY;
    camadas.forEach(({ d, i, sx, sub, ceu }) => {
      const g = geo[i];
      if (!g) return;
      const top = g.top - y0, bottom = top + g.h;
      if (bottom < -200 || top > vh + 400) return; // fora da tela
      let x = 0, y = 0;
      if (ceu) y = Math.max(0, -top) * 0.3; // sol e nuvens ficam para trás
      else {
        x = (top + g.h / 2 - vh / 2) * sx; // a paisagem desliza de lado
        y = (1 - entre(vh + 150 - bottom, 0, 450)) * sub; // sobe ao entrar na tela
      }
      d.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    });
  }
  let pedido = false;
  const pedir = () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => { pedido = false; atualizar(); });
  };
  addEventListener("scroll", pedir, { passive: true });
  new ResizeObserver(() => { medir(); pedir(); }).observe(document.body);
  medir();
  atualizar();
})();