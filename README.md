# Hold Stay — Gestão completa de imóveis para temporada

Landing page institucional e de captação de leads para a [Hold Stay](https://holdstay.com.br), empresa de gestão de imóveis de curta temporada (Airbnb) em Palmas–TO.

## Stack

| Camada    | Tecnologia |
|-----------|------------|
| Frontend  | HTML, CSS e JavaScript (vanilla, sem framework) |
| Backend   | Vercel Serverless Functions (`api/leads.js`, Node.js 18+) |
| Banco     | Supabase (PostgreSQL com RLS) |
| E-mail    | Resend (notificação de novos leads) |
| Deploy    | Vercel |

## Estrutura de arquivos

```
├── index.html           ← Página principal (one-page)
├── privacidade.html     ← Política de Privacidade (LGPD)
├── config.js            ← Dados de negócio: SITE, PROPERTIES, AREA_CODES
├── script.js            ← Links, formulário, animações, tema
├── cenario.js           ← Fundo SVG animado (orla de Palmas)
├── slider.js            ← Carrossel do portfólio
├── style.css            ← Estilos globais, tema escuro, responsivo
├── api/
│   └── leads.js         ← Endpoint POST /api/leads (serverless)
├── supabase/
│   └── schema.sql       ← Tabelas, RLS e função de rate-limit
├── public/img/          ← Imagens (logo, fotos dos imóveis, favicon)
├── vercel.json          ← Configuração de deploy
├── .vercelignore        ← Arquivos excluídos do deploy estático
└── .env.example         ← Modelo de variáveis de ambiente
```

## Como rodar localmente

1. **Clone o repositório**
   ```bash
   git clone <url-do-repo>
   cd hold-stay
   ```

2. **Crie o arquivo `.env`** a partir do exemplo e preencha os valores:
   ```bash
   cp .env.example .env
   ```

   | Variável | Descrição |
   |----------|-----------|
   | `SUPABASE_URL` | URL do projeto Supabase |
   | `SUPABASE_SECRET_KEY` | Chave `service_role` do Supabase |
   | `RESEND_API_KEY` | Chave da API do Resend |
   | `RESEND_FROM` | E-mail remetente verificado no Resend |
   | `LEADS_NOTIFY_EMAIL` | E-mail que recebe a notificação de novo lead |
   | `RATE_LIMIT_SECRET` | Segredo longo e aleatório para HMAC do IP |

3. **Aplique o schema no Supabase** (via SQL Editor do dashboard ou CLI):
   ```bash
   psql "$SUPABASE_DB_URL" -f supabase/schema.sql
   ```

4. **Inicie o servidor de desenvolvimento da Vercel**:
   ```bash
   npx vercel dev
   ```
   O site abrirá em `http://localhost:3000`.

## Deploy

O deploy é automático via integração Vercel + Git. Ao fazer push na branch `main`, a Vercel faz o build e publica.

Certifique-se de que todas as variáveis do `.env.example` estejam configuradas no painel **Settings → Environment Variables** do projeto na Vercel.

## Fluxo do formulário

1. Usuário preenche o formulário em `#contato`
2. JavaScript valida os campos no cliente (incluindo DDDs reais)
3. `POST /api/leads` é chamado:
   - Valida campos e honeypot no servidor
   - Rate-limit de 60s por IP (HMAC SHA-256 via Supabase RPC)
   - Salva o lead na tabela `public.leads`
   - Envia e-mail de notificação via Resend
4. Se a API estiver indisponível, o WhatsApp é aberto como fallback
5. Mensagem de sucesso + link para WhatsApp
