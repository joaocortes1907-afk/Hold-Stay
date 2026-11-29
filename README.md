# Hold Stay — Gestão completa de imóveis para temporada

Landing page institucional e de captação de leads para a [Hold Stay](https://holdstay.com.br), empresa de gestão de imóveis de curta temporada (Airbnb) em Palmas–TO.

## Stack

- **Frontend:** HTML, CSS e JavaScript (100% estático, sem framework nem banco de dados)
- **Contato:** WhatsApp direto + cópia opcional por e-mail via [FormSubmit](https://formsubmit.co) quando `SITE.leadsEmail` estiver configurado
- **Deploy:** Vercel

## Estrutura de arquivos

```
├── index.html           ← Página principal (one-page)
├── privacidade.html     ← Política de Privacidade (LGPD)
├── config.js            ← Dados de negócio: SITE, PROPERTIES, AREA_CODES
├── script.js            ← Links, formulário, animações, tema
├── cenario.js           ← Fundo SVG em camadas com orla de Palmas e prédios ao longe
├── slider.js            ← Carrossel do portfólio
├── style.css            ← Estilos globais, tema escuro, responsivo
├── public/img/          ← Identidade visual, retratos e fotos dos imóveis
├── vercel.json          ← Configuração de deploy
└── .vercelignore        ← Arquivos excluídos do deploy estático
```

## Fluxo do formulário

1. Usuário preenche o formulário em `#contato` e aceita a Política de Privacidade.
2. O JavaScript valida os campos no navegador (incluindo DDDs brasileiros válidos).
3. Ao enviar:
   - Abre o WhatsApp em nova aba com a mensagem pronta.
   - Se `SITE.leadsEmail` estiver preenchido, envia uma cópia em segundo plano via FormSubmit.

> Para habilitar cópias por e-mail, preencha `SITE.leadsEmail` em `config.js` e conclua a ativação solicitada pelo FormSubmit no primeiro envio.

## Cenário

`cenario.js` desenha a orla de Palmas em camadas SVG: céu, prédios ao longe, lago, ponte Siqueira Campos e calçadão com palmeiras. As cores acompanham os temas claro e escuro do site.

## Como rodar localmente

Basta abrir o `index.html` com qualquer servidor estático, por exemplo:

```bash
npx serve .
```

## Deploy

O deploy é automático na Vercel ao fazer `git push` na branch `main` (sem necessidade de variáveis de ambiente).
