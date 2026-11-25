# Hold Stay

Site institucional em HTML, CSS e JavaScript puro, com formulário servido por uma função JavaScript em `/api/leads`.

## Prévia local

Sirva a pasta do projeto com qualquer servidor estático e abra `index.html`. O formulário visual e o portfólio funcionam no navegador; o envio real depende da função `/api/leads` e das variáveis de ambiente da implantação.

## Captação de leads

1. Configure as variáveis de `.env.example` no projeto Vercel. Nunca coloque chaves Supabase ou Resend em `script.js`.
2. Execute `supabase/schema.sql` no SQL Editor do Supabase.
3. Publique o projeto na Vercel com as variáveis `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (ou `SUPABASE_SERVICE_ROLE_KEY` legado), `RESEND_API_KEY`, `RESEND_FROM`, `LEADS_NOTIFY_EMAIL` e `RATE_LIMIT_SECRET`.

O endpoint valida os dados no servidor, confere o honeypot e aplica uma janela de 60 segundos por IP com hash HMAC armazenado no Supabase. O lead é gravado antes do alerta via Resend; se o e-mail falhar, o envio continua confirmado e a página oferece WhatsApp.

## Conteúdo

Os sete links, fotos e títulos do portfólio ficam em `script.js`; as imagens fornecidas estão em `public/img`. Os contatos públicos do WhatsApp, e-mail e Instagram também estão no início de `script.js`. Atualize os dados oficiais da controladora e o contato de privacidade antes de publicar a página legal.
