# 🏠 Hold Stay — Gestão Completa de Imóveis para Temporada

<p align="left">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

Landing page oficial da **Hold Stay**, empresa especializada na administração ponta a ponta de imóveis para locação por temporada (Airbnb e plataformas correlatas) em Palmas – TO. O projeto foi construído com foco em **alta performance, acessibilidade, identidade visual regional e conversão rápida de proprietários**.

---

## ✨ Funcionalidades e Destaques Técnicos

* **🎨 Motor Gráfico Procedural em SVG (Orla de Palmas):** Cenário vetorial gerado dinamicamente via JavaScript (`script.js`) retratando o Lago de Palmas, as torres da cidade, a Ponte Siqueira Campos e a orla com palmeiras e quiosques. Cada seção possui uma *seed* própria e efeito *parallax* acelerado por GPU (`translate3d` + `requestAnimationFrame`).
* **🌗 Tema Claro & Escuro (Dia & Noite):** Alternância suave entre modo diurno e noturno (`data-tema="dark"`) com persistência em `localStorage` e detecção automática de preferência do sistema (`prefers-color-scheme`). À noite, as janelas dos prédios piscam e os postes da ponte acendem com halos de luz.
* **⚡ Zero Dependências / Vanilla Stack:** Desenvolvido 100% em HTML5, CSS3 moderno (`color-mix`, `clamp`, CSS Variables) e JavaScript puro (ES6+), garantindo carregamento instantâneo e nota máxima no Lighthouse.
* **📲 Funil de Conversão Inteligente (WhatsApp + Backup):**
  * Máscara e validação rigorosa de telefone (DDD + 9º dígito), e-mail e consentimento LGPD.
  * Proteção anti-spam via campo *honeypot* invisível.
  * Redirecionamento direto para o WhatsApp com mensagem pré-formatada contendo os dados do lead e envio paralelo opcional via FormSubmit / integração Supabase.
* **♿ Acessibilidade & Performance:** Suporte nativo a navegação por teclado (`:focus-visible`), atributos ARIA completos e respeito integral à diretiva `prefers-reduced-motion`.

---

## 📂 Estrutura do Projeto

A organização dos arquivos foi planejada para separar ativos estáticos, estilos modulares, scripts de comportamento e configurações de infraestrutura/banco de dados:

```text
hold-stay/
├── 📁 public/
│   └── 📁 img/                        # Ativos visuais e mídia otimizada
│       ├── 🖼️ Dominique.jpeg          # Foto institucional da fundadora
│       ├── 🖼️ imovel sessao 1.jpeg    # Destaque principal da seção Hero
│       ├── 🖼️ imovel-1.avif           # Portfólio: YVY Home 1
│       ├── 🖼️ imovel-2.avif           # Portfólio: YVY Home 2
│       ├── 🖼️ imovel-3.avif           # Portfólio: YOU By Fama 1
│       ├── 🖼️ imovel-4.avif           # Portfólio: YVY Home 3
│       ├── 🖼️ imovel-5.avif           # Portfólio: YVY Home 4
│       ├── 🖼️ imovel-6.avif           # Portfólio: YVY Home 5
│       ├── 🖼️ imovel-7.avif           # Portfólio: YVY Home 6
│       └── 🖼️ logo hold stay.jpg      # Logotipo oficial da marca
│
├── 📁 supabase/
│   └── 🗄️ schema.sql                  # Estrutura de tabelas e políticas RLS para leads
│
├── ⚙️ .env.example                    # Modelo de variáveis de ambiente
├── 🙈 .gitignore                      # Arquivos ignorados pelo controle de versão
├── 📜 hero.js                         # Scripts auxiliares da dobra principal
├── 📦 holdstay-site.zip               # Pacote de distribuição/backup
├── 🌐 index.html                      # Página principal (Landing Page)
├── 📜 leads.js                        # Módulo de gerenciamento e envio de leads
├── 🎨 marca.css                       # Tokens de design e identidade visual
├── 🔒 privacidade.html                # Página dedicada à Política de Privacidade (LGPD)
├── 📖 README.md                       # Documentação oficial do repositório
├── 📜 script.js                       # Core JS (Portfólio, Formulário, Tema e Cenário SVG)
├── 📜 slider.js                       # Controle e interatividade do carrossel de imóveis
├── 🎨 style.css                       # Folha de estilos principal, layout e animações
└── ▲ vercel.json                      # Configurações de rotas, headers e deploy na Vercel