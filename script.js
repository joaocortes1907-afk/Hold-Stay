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
  const progresso = () =>
    raiz.style.setProperty("--p", (raiz.scrollTop / ((raiz.scrollHeight - raiz.clientHeight) || 1)).toFixed(3));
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