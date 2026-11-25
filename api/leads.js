// Vercel serverless endpoint. Secrets stay in server environment variables.
const { createHmac } = require("node:crypto");
const { isIP } = require("node:net");

const PROPERTY_TYPES = {
  casa: "Casa",
  studio_loft: "Studio/Loft",
  apartamento: "Apartamento",
  outro: "Outro",
};

const AREA_CODES = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  "21", "22", "24", "27", "28", "31", "32", "33", "34", "35", "37", "38",
  "41", "42", "43", "44", "45", "46", "47", "48", "49", "51", "53", "54", "55",
  "61", "62", "63", "64", "65", "66", "67", "68", "69",
  "71", "73", "74", "75", "77", "79", "81", "82", "83", "84", "85", "86", "87", "88", "89",
  "91", "92", "93", "94", "95", "96", "97", "98", "99",
]);

function respond(res, status, body, headers = {}) {
  Object.entries({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...headers,
  }).forEach(([name, value]) => res.setHeader(name, value));
  return res.status(status).json(body);
}

function isValidPhone(value) {
  if (typeof value !== "string" || !/^[0-9()\s-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (!AREA_CODES.has(digits.slice(0, 2))) return false;
  const subscriber = digits.slice(2);
  if (digits.length === 11) return /^9\d{8}$/.test(subscriber);
  if (digits.length === 10) return /^[2-5]\d{7}$/.test(subscriber);
  return false;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"]?.split(",")[0]?.trim();
  const candidate = forwarded || req.headers["x-real-ip"]?.trim();
  return candidate && isIP(candidate) ? candidate : undefined;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return respond(res, 405, { error: "Método não permitido." }, { Allow: "POST" });

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return respond(res, 400, { error: "Não foi possível ler os dados enviados." }); }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond(res, 400, { error: "Não foi possível ler os dados enviados." });
  }
  if (body.website !== undefined && body.website !== "") {
    return respond(res, 200, { ok: true, notificationSent: true });
  }

  const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const propertyType = body.property_type;
  if (
    fullName.length < 3 || fullName.length > 120 ||
    !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email) ||
    !isValidPhone(body.phone) ||
    !Object.hasOwn(PROPERTY_TYPES, propertyType) ||
    body.lgpd_consent !== true
  ) {
    return respond(res, 400, { error: "Confira os campos e tente novamente." });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.RESEND_FROM || process.env.HOLD_STAY_FROM_EMAIL;
  const notifyEmail = process.env.LEADS_NOTIFY_EMAIL || process.env.HOLD_STAY_LEAD_EMAIL;
  const rateSecret = process.env.RATE_LIMIT_SECRET;
  if (!supabaseUrl || !supabaseKey || !resendKey || !emailFrom || !notifyEmail || !rateSecret) {
    return respond(res, 503, { error: "O formulário ainda não está disponível. Fale com a Hold Stay pelos canais diretos." });
  }

  const ip = getClientIp(req);
  if (!ip) return respond(res, 503, { error: "Não foi possível validar o envio agora. Tente novamente em instantes." });

  const ipHash = createHmac("sha256", rateSecret).update(ip).digest("hex");
  let limitResponse;
  try {
    limitResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_lead_rate_limit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({ p_ip_hash: ipHash }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return respond(res, 503, { error: "Não foi possível validar o envio agora. Tente novamente em instantes." });
  }
  if (!limitResponse.ok) {
    console.error("Lead rate-limit service unavailable.");
    return respond(res, 503, { error: "Não foi possível validar o envio agora. Tente novamente em instantes." });
  }
  if (await limitResponse.json() !== true) {
    return respond(res, 429, { error: "Aguarde um minuto antes de enviar outro contato." }, { "Retry-After": "60" });
  }

  const digits = body.phone.replace(/\D/g, "");
  const phone = digits.length === 11
    ? `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    : `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;

  let databaseResponse;
  try {
    databaseResponse = await fetch(`${supabaseUrl}/rest/v1/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        full_name: fullName,
        phone,
        email,
        property_type: propertyType,
        lgpd_consent: true,
        status: "novo",
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    console.error("Lead could not be stored.");
    return respond(res, 500, { error: "Não foi possível registrar seu contato. Tente novamente." });
  }
  if (!databaseResponse.ok) {
    console.error("Lead could not be stored.");
    return respond(res, 500, { error: "Não foi possível registrar seu contato. Tente novamente." });
  }

  let notificationSent = false;
  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({
        from: emailFrom,
        to: notifyEmail,
        subject: "Novo interesse de proprietário — Hold Stay",
        text: [
          "Novo lead recebido pelo site Hold Stay.",
          `Nome: ${fullName}`,
          `WhatsApp: ${phone}`,
          `E-mail: ${email}`,
          `Tipo do imóvel: ${PROPERTY_TYPES[propertyType]}`,
        ].join("\n"),
        html: `<h2>Novo interesse de proprietário</h2><p><strong>Nome:</strong> ${escapeHtml(fullName)}</p><p><strong>WhatsApp:</strong> ${escapeHtml(phone)}</p><p><strong>E-mail:</strong> ${escapeHtml(email)}</p><p><strong>Tipo do imóvel:</strong> ${escapeHtml(PROPERTY_TYPES[propertyType])}</p>`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    notificationSent = emailResponse.ok;
  } catch {
    notificationSent = false;
  }
  if (!notificationSent) console.error("Lead notification could not be sent.");
  return respond(res, 201, { ok: true, notificationSent });
};
