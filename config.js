// ===== CONFIGURAÇÃO (troque pelos dados reais) =====
const SITE = {
  whatsapp: "5594991359550",   // WhatsApp que recebe as mensagens (só números: 55 + DDD + número)
  email: "contato@holdstay.com.br",
  leadsEmail: "contato@holdstay.com.br", // e-mail que recebe cópia de cada formulário via FormSubmit
  instagram: "hold.stay",
};

// DDDs válidos do Brasil
const AREA_CODES = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  "21", "22", "24", "27", "28", "31", "32", "33", "34", "35", "37", "38",
  "41", "42", "43", "44", "45", "46", "47", "48", "49", "51", "53", "54", "55",
  "61", "62", "63", "64", "65", "66", "67", "68", "69",
  "71", "73", "74", "75", "77", "79", "81", "82", "83", "84", "85", "86", "87", "88", "89",
  "91", "92", "93", "94", "95", "96", "97", "98", "99",
]);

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
