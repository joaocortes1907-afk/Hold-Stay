# Hold Stay — Gestão completa de imóveis para temporada

Landing page institucional e de captação de leads para a [Hold Stay](https://holdstay.com.br), empresa de gestão de imóveis de curta temporada (Airbnb) em Palmas–TO.

## Stack

- **Frontend:** HTML, CSS e JavaScript (100% estático, sem framework nem banco de dados)
- **Contato:** WhatsApp direto + cópia automática por e-mail via [FormSubmit](https://formsubmit.co)
- **Deploy:** Vercel

## Estrutura de arquivos

```
├── index.html           ← Página principal (one-page)
├── privacidade.html     ← Política de Privacidade (LGPD)
├── config.js            ← Dados de negócio: SITE, PROPERTIES, AREA_CODES
├── script.js            ← Links, formulário, animações, tema
├── cenario.js           ← Fundo SVG animado (orla de Palmas)
├── slider.js            ← Carrossel do portfólio
├── style.css            ← Estilos globais, tema escuro, responsivo
├── public/img/          ← Imagens (logo, fotos dos imóveis, favicon)
├── vercel.json          ← Configuração de deploy
└── .vercelignore        ← Arquivos excluídos do deploy estático
```

## Fluxo do formulário

1. Usuário preenche o formulário em `#contato` e aceita a Política de Privacidade.
2. O JavaScript valida os campos no navegador (incluindo DDDs brasileiros válidos).
3. Ao enviar:
   - Abre o WhatsApp em nova aba com a mensagem pronta.
   - Envia a mesma mensagem em segundo plano para `SITE.leadsEmail` (`contato@holdstay.com.br`) via `formsubmit.co`.

> **Ativação única do e-mail:** no primeiro envio do formulário, o FormSubmit enviará um e-mail de confirmação para `contato@holdstay.com.br`. Basta clicar no link de ativação uma única vez para começar a receber todas as cópias.

## Como rodar localmente

Basta abrir o `index.html` com qualquer servidor estático, por exemplo:

```bash
npx serve .
```

## Deploy

O deploy é automático na Vercel ao fazer `git push` na branch `main` (sem necessidade de variáveis de ambiente).
