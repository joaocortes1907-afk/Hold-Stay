// Função serverless (Vercel). Sem dependências: usa fetch nativo do Node 18+.
// Variáveis de ambiente: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM, LEADS_NOTIFY_EMAIL

const hits = new Map(); // RN05: em memória (por instância). Em produção, use Upstash/Redis.
const TYPES = { casa: "Casa", studio_loft: "Studio/Loft", apartamento: "Apartamento", outro: "Outro" };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function validPhone(v) {
  const d = String(v).replace(/\D/g, "");
  return (d.length === 10 || d.length === 11) && Number(d.slice(0, 2)) >= 11 && (d.length === 10 || d[2] === "9");
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
  if (hits.has(ip)) return res.status(429).json({ error: "Aguarde um minuto antes de enviar novamente." });

  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: finge sucesso para o bot

  const name = String(b.full_name || "").trim();
  const email = String(b.email || "").trim();
  if (
    name.length < 3 || name.length > 120 ||
    !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email) ||
    !validPhone(b.phone) || !TYPES[b.property_type] || b.lgpd_consent !== true
  ) return res.status(422).json({ error: "Confira os campos e tente novamente." });

  hits.set(ip, now);
  const phone = String(b.phone).replace(/\D/g, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // RN03: salvar no banco e avisar a gestora ao mesmo tempo
  const [db, mail] = await Promise.allSettled([
    fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
      body: JSON.stringify({ full_name: name, phone, email, property_type: b.property_type, lgpd_consent: true }),
    }).then((r) => { if (!r.ok) throw new Error("Supabase " + r.status); }),
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: process.env.LEADS_NOTIFY_EMAIL,
        subject: `Novo lead: ${name}`,
        html: `<p><b>Nome:</b> ${esc(name)}</p><p><b>WhatsApp:</b> ${esc(phone)}</p><p><b>E-mail:</b> ${esc(email)}</p><p><b>Imóvel:</b> ${esc(TYPES[b.property_type])}</p>`,
      }),
    }).then((r) => { if (!r.ok) throw new Error("Resend " + r.status); }),
  ]);

  if (mail.status === "rejected") console.error("Falha ao enviar e-mail:", mail.reason);
  if (db.status === "rejected") {
    hits.delete(ip);
    console.error("Falha ao salvar lead:", db.reason);
    return res.status(500).json({ error: "Não foi possível salvar. Tente novamente." });
  }
  return res.status(200).json({ ok: true });
};
