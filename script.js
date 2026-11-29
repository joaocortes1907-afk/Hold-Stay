// ===== script.js =====
// Depende de config.js (SITE, PROPERTIES, AREA_CODES) carregado antes.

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
const count = $("#count");
if (count) count.textContent = PROPERTIES.length;

// ===== Formulário (salva no backend e abre o WhatsApp) =====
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
    const d = String(v).replace(/\D/g, "");
    if (!AREA_CODES.has(d.slice(0, 2))) return false;
    const sub = d.slice(2);
    if (d.length === 11) return /^9\d{8}$/.test(sub);
    if (d.length === 10) return /^[2-5]\d{7}$/.test(sub);
    return false;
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
    $("#success h3").textContent = "Recebemos seus dados!";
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

  const serverErr = $("#server-err");
  const submitBtn = $("#submit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!Object.keys(rules).map(check).every(Boolean)) return;

    const data = {
      full_name: form.elements.full_name.value.trim(),
      phone: form.elements.phone.value,
      email: form.elements.email.value.trim(),
      property_type: form.elements.property_type.value,
      lgpd_consent: true,
      website: form.elements.website.value, // campo escondido anti-spam
    };
    if (data.website) { form.hidden = true; $("#success").hidden = false; return; } // robô: finge que deu certo

    const msg = `Olá! Sou ${data.full_name}, acabei de preencher o formulário no site. Tenho ${TYPES[data.property_type]} e quero saber mais sobre a gestão da Hold Stay.\n\nTelefone: ${data.phone}\nE-mail: ${data.email}`;
    const url = wa(msg);

    // desabilita o botão e mostra loading
    submitBtn.disabled = true;
    serverErr.hidden = true;

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        serverErr.textContent = body.error || "Não foi possível enviar. Tente novamente.";
        serverErr.hidden = false;
        submitBtn.disabled = false;
        return;
      }
    } catch {
      // se a API não estiver disponível, ainda abre o WhatsApp como fallback
      console.warn("API /api/leads indisponível, prosseguindo com WhatsApp.");
    }

    // abre o WhatsApp em outra aba (precisa ser síncrono com o gesto do user em mobile)
    const aberto = window.open(url, "_blank");
    showSuccess(url, !!aberto);
  });
}

// ===== Animações =====
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;

  // linha amarela de progresso da rolagem, embaixo da navbar
  const barra = $(".nav");
  if (barra) {
    const progresso = () =>
      barra.style.setProperty("--p", (raiz.scrollTop / ((raiz.scrollHeight - raiz.clientHeight) || 1)).toFixed(3));
    addEventListener("scroll", progresso, { passive: true });
    progresso();
  }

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
