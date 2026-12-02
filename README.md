# Hold Stay

Site institucional da **Hold Stay**, empresa de gestão de imóveis para hospedagem por temporada em Palmas, Tocantins. A página apresenta os serviços, imóveis, canais de contato e um formulário para proprietários interessados.

Site: [holdstay.com.br](https://holdstay.com.br)

## Sobre o projeto

O site é estático e feito com HTML, CSS e JavaScript puro. Não usa framework, etapa de build nem banco de dados. A hospedagem e os deploys são feitos pela Vercel.

Principais recursos:

- Layout responsivo com temas claro e escuro.
- Cenário ilustrado da orla de Palmas.
- Portfólio de imóveis com links para os anúncios.
- Formulário de contato com validação no navegador e consentimento de privacidade.
- Envio dos dados do lead por e-mail via FormSubmit e abertura do WhatsApp com uma mensagem preenchida.
- Política de Privacidade em `privacidade.html`.

## Estrutura

| Arquivo ou pasta | Função |
| --- | --- |
| `index.html` | Página principal e conteúdo do site. |
| `style.css` | Layout, identidade visual, responsividade e temas. |
| `script.js` | Links de contato, validação e envio do formulário, tema e interações. |
| `config.js` | Dados de contato, códigos de área aceitos e lista de imóveis. |
| `cenario.js` | Ilustração em camadas da orla e dos prédios ao fundo. |
| `slider.js` | Interações do carrossel de imóveis. |
| `privacidade.html` | Política de Privacidade. |
| `public/img/` | Logo, ícones e imagens usados pelo site. |
| `vercel.json` | Configuração de publicação e redirecionamento da página inicial. |
| `.vercelignore` | Arquivos que não precisam ser enviados para a Vercel. |

## Rodar localmente

É necessário ter Python instalado. Na pasta do projeto, inicie um servidor local:

```bash
python -m http.server 8000
```

Depois, acesse [http://localhost:8000](http://localhost:8000). Para encerrar o servidor, pressione `Ctrl+C` no terminal.

Também é possível usar outro servidor estático. Como o site usa arquivos JavaScript e recursos locais, abrir `index.html` diretamente como arquivo pode não reproduzir o ambiente de hospedagem corretamente.

## Formulário e contatos

Os dados de contato ficam no início de `config.js`, no objeto `SITE`:

```js
const SITE = {
  whatsapp: "5521970316623", // código do país + DDD + número, somente dígitos
  email: "holdstay.pmw@gmail.com",
  instagram: "hold.stay",
};
```

O formulário valida os campos no navegador e, após o envio:

1. Abre o WhatsApp com uma mensagem contendo nome, tipo do imóvel, telefone e e-mail. A pessoa ainda precisa enviar a mensagem no WhatsApp.
2. Envia os dados do formulário para o endereço definido em `SITE.email`, usando o serviço FormSubmit.

Na primeira utilização, o FormSubmit pode exigir a confirmação do endereço destinatário por e-mail. Se o serviço estiver indisponível ou ainda não estiver ativado, o site informa que o aviso por e-mail falhou e mantém a opção de abrir o WhatsApp.

Links de e-mail do site abrem o aplicativo de e-mail configurado no dispositivo, com assunto e texto inicial preenchidos. A pessoa precisa enviar a mensagem.

## Atualizar os imóveis

Edite a lista `PROPERTIES` em `config.js`. Cada item inclui código, título, destaques, caminho da imagem e link do anúncio. Coloque as imagens correspondentes em `public/img/` e mantenha o caminho do arquivo atualizado na lista.

## Publicação na Vercel

O projeto não precisa de comando de build: a pasta raiz contém os arquivos estáticos do site. Com o repositório conectado à Vercel, um `git push` para a branch de produção configurada inicia um novo deploy. A Vercel também pode gerar deploys de prévia para outras branches, conforme as configurações do projeto.

O `vercel.json` redireciona `/index.html` para `/`, para que a página inicial use a raiz do domínio. O domínio personalizado e a branch de produção são configurados no painel da Vercel.

## Privacidade

O uso e o envio de dados do formulário estão descritos em [`privacidade.html`](privacidade.html). Antes de alterar os campos ou o destino do formulário, atualize também essa política para refletir o fluxo real.
