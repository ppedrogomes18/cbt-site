# Cerrado Bike Trilhas

Site do Cerrado Bike Trilhas (CBT), grupo de voluntários que abre e mantém trilhas de mountain bike em Luziânia (GO).

**No ar:** https://ppedrogomes18.github.io/cbt-site/

![Status do site](https://img.shields.io/website?url=https%3A%2F%2Fppedrogomes18.github.io%2Fcbt-site%2F&label=site&up_message=no%20ar&down_message=fora%20do%20ar)
![JavaScript sem framework](https://img.shields.io/badge/JavaScript-sem%20framework-F7DF1E?logo=javascript&logoColor=black)
![Vercel Functions](https://img.shields.io/badge/Vercel-Functions-000000?logo=vercel)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-hospedagem-222222?logo=githubpages)

> **About in English.** Website for Cerrado Bike Trilhas, a volunteer group that builds and maintains mountain bike trails in Luziânia, Brazil. It is plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages, plus three serverless functions on Vercel for paid event registration (Mercado Pago checkout, Firestore, confirmation email via Resend). Page content lives in JSON files, so the team can update the site from GitHub's web editor without touching code.

<p align="center">
  <img src="docs/prints/computador.jpg" alt="Topo do site no computador: o título Cerrado Bike Trilhas sobre um pôr do sol do Cerrado, com chapadas verdes, nuvens e, à direita, a trilha que marca a altitude" width="70%">
  &nbsp;
  <img src="docs/prints/celular.jpg" alt="O mesmo topo no celular, com o menu recolhido" width="22%">
</p>

## O problema

Luziânia já foi uma das cidades com mais praticantes de mountain bike do Centro-Oeste, mas o esporte entrou em declínio por lá. Em 2019, um grupo de moradores fundou o CBT para retomar o pedal: abre e cuida de trilhas em áreas particulares cedidas para uso público.

O grupo precisava de um lugar só para:

- mostrar as trilhas, as regras de uso e como chegar;
- chamar voluntários para a manutenção;
- receber doações por Pix e mostrar para onde foi o dinheiro;
- vender inscrições dos treinos cronometrados, com pagamento online.

E tudo isso precisava ser atualizado por gente que não programa.

## O que o site faz

**Página principal** (`index.html`), montada a partir dos arquivos de `dados/`:

- História do grupo, como chegar (com link para o Google Maps) e regras das trilhas.
- As 12 trilhas, por dificuldade (verde, azul, vermelha e preta), desenhadas como um caminho de terra em SVG que desce em zigue-zague da mais fácil para a mais difícil, com uma bike que acompanha a rolagem.
- Chamada de voluntários: dias, ponto de encontro e o que levar.
- Doações por Pix: QR Code, botão para copiar o código e barra de meta.
- Loja com pedido pelo WhatsApp e prestação de contas com entradas e saídas.
- Galeria de fotos e vídeos com visor navegável pelo teclado.

**Inscrição em eventos** (`inscricao.html` e `confirmacao.html`), feita para o 2º Treino Cronometrado CBT:

- Formulário com nome, e-mail, data de nascimento, telefone, cidade e categoria, validado no navegador e de novo no servidor.
- Pagamento no Checkout Pro do Mercado Pago. Os dados do cartão ou do Pix ficam no ambiente do Mercado Pago, nunca passam pelo site.
- Com o pagamento aprovado, a inscrição é gravada no Firestore e a pessoa recebe um e-mail de confirmação enviado pela Resend.
- Lista pública de inscritos por categoria, que mostra só os nomes.

**Conteúdo editável sem código.** Trilhas, meta de doação, loja, prestação de contas e galeria ficam em `dados/*.json`. A equipe edita pelo próprio GitHub, e o site atualiza sozinho. Loja, galeria, prestação de contas e barra de meta somem da página quando estão vazias. Um texto entre colchetes, como `"[HORÁRIOS]"`, aparece com borda tracejada para lembrar que falta preencher. O passo a passo para a equipe está em [docs/COMO-EDITAR.md](docs/COMO-EDITAR.md).

As outras páginas (`sobre.html`, `doacoes.html` etc.) são da versão anterior do site e continuam publicadas para não quebrar links antigos.

## Stack e por quê

| Escolha | Por quê |
|---|---|
| HTML, CSS e JavaScript puro, sem framework e sem build | Quem atualiza o site são voluntários, direto no GitHub. Sem etapa de build, um commit no JSON já é a publicação. |
| GSAP + ScrollTrigger (cdnjs) | A descida do topo, os títulos letra a letra e os cards que flutuam. Carregado com SRI; sem ele, ou com "reduzir movimento", a página aparece completa e parada. |
| GitHub Pages | Hospedagem gratuita para o site estático, publicada a cada push na `main`. |
| Funções serverless na Vercel (Node.js) | O token do Mercado Pago e a chave da Resend não podem ir para o navegador. Três funções pequenas resolvem isso sem manter servidor. |
| Mercado Pago Checkout Pro | Aceita Pix e cartão, que é o que o público brasileiro usa, e tira os dados de pagamento do site. |
| Firebase Firestore | Guarda as inscrições confirmadas. |
| Resend | Envia o e-mail de confirmação por uma API HTTP simples. |

## Como rodar localmente

**Só o site.** As páginas carregam os JSON com `fetch`, então abrir o `index.html` direto do disco não funciona. Use um servidor estático:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

**Site e funções** (Node.js 24):

```bash
npm install
cp .env.example .env.local   # preencha os valores
npx vercel dev
```

Em `localhost`, as páginas de inscrição chamam a API de produção por padrão. Para usar as funções locais, coloque `"apiBaseUrl": "http://localhost:3000"` no `config.json` (e não faça commit dessa mudança).

### Variáveis de ambiente

Os nomes e o formato estão no [`.env.example`](.env.example). Na Vercel, cadastre com os mesmos nomes em *Settings → Environment Variables*.

| Variável | Obrigatória | Para quê |
|---|---|---|
| `MERCADO_PAGO_ACCESS_TOKEN` | sim | Criar o pagamento e consultar o status |
| `MERCADO_PAGO_WEBHOOK_SECRET` | recomendada | Conferir a assinatura do webhook |
| `RESEND_API_KEY` | para enviar e-mail | E-mail de confirmação |
| `RESEND_FROM` | não | Remetente do e-mail |
| `PUBLIC_SITE_BASE_URL` | não | URL de retorno do pagamento e do webhook |
| `ALLOWED_ORIGINS` | não | Origens extras aceitas pelo CORS |
| `INSCRIPTION_UNIT_PRICE` | não | Preço da inscrição (padrão: R$ 80) |

## Estrutura

```
*.html        páginas (na raiz, para manter os links)
css/          estilos
js/           scripts do navegador
dados/        conteúdo editável da página principal (JSON)
img/          logo, ícones e fotos da galeria
api/          funções serverless da Vercel
  _lib/       CORS, rate limit e headers compartilhados
docs/         arquitetura, guia de edição e prints
config.json   dados do evento usados pelas páginas de inscrição
sw.js         service worker de desligamento (veja abaixo)
vercel.json   headers de segurança (CSP, HSTS etc.)
```

Mais detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Decisões técnicas e desafios

### Segurança das funções de pagamento

- **O preço não vem do navegador.** A função define o valor no servidor, a partir de `INSCRIPTION_UNIT_PRICE`, e valida de novo todos os campos do formulário.
- **A confirmação não confia no cliente.** A função consulta o pagamento na API do Mercado Pago e só grava a inscrição se o status for `approved`. Quando o segredo do webhook está configurado e o aviso traz o header `x-signature`, a assinatura HMAC-SHA256 é conferida.
- **Sem inscrição duplicada.** O webhook do Mercado Pago e a página de confirmação podem chegar ao mesmo tempo. A inscrição é gravada com um ID fixo (`mp_<id do pagamento>`) dentro de uma transação do Firestore, então só a primeira cria o registro e só ela envia o e-mail.
- **Limites na borda.** CORS só para uma lista de origens, rate limit por IP (20, 30 e 60 requisições a cada 15 minutos, conforme a rota) com bloqueio temporário, e erros sem detalhes internos em produção.
- **CSP sem `unsafe-inline`.** Nenhuma página tem script ou `onclick` inline, o que permite uma Content Security Policy restrita no `vercel.json`.

Limitação conhecida: o rate limit fica em memória, então vale por instância da função e zera quando ela reinicia. O próximo passo seria um armazenamento compartilhado.

### Service worker que precisou ser desligado

Uma versão antiga do site registrava um service worker que guardava as páginas em cache. Depois de uma atualização, quem já tinha visitado o site continuava vendo a versão velha. Apagar o arquivo não resolveria, porque o navegador continua usando o service worker que já está instalado. A solução foi publicar, no mesmo endereço `/sw.js`, uma versão que apaga todos os caches e se desregistra sozinha. Além disso, o `script.js` da home remove registros antigos ao carregar a página.

### Desempenho

- Fotos em WebP com fallback em JPG (`<picture>`), `srcset` para telas diferentes, `loading="lazy"` e `decoding="async"`.
- O vídeo do topo só é carregado se a pessoa não estiver em modo de economia de dados, numa conexão 2G/3G ou com "reduzir movimento" ligado. Nesses casos aparece só a imagem.
- Os seis arquivos de `dados/` são buscados em paralelo. Se um falhar ou estiver com erro de JSON, o resto da página continua funcionando.
- As animações respeitam `prefers-reduced-motion`.
- O caminho das trilhas era redesenhado três vezes na carga (montagem, `ResizeObserver` e `fonts.ready`), e cada vez chamava `getPointAtLength` centenas de vezes. Agora ele só é redesenhado quando a posição de algum elemento muda. No Lighthouse em modo celular, o Total Blocking Time da home caiu de 1.190 ms para 250 ms e a nota de desempenho subiu de 74 para 93.

## Autor

**Pedro Augusto Gomes Peres** · [github.com/ppedrogomes18](https://github.com/ppedrogomes18)

## Créditos do visual

O visual da página principal (tipografia, faixas de cor, cards, a descida entre as nuvens e a animação dos títulos) é adaptado do template **Alto Coffee Template**, de Kedhareswer Naidu, sob licença MIT. O gerador de nuvens e o grão em `js/alto.js` vêm desse template. A trilha-altímetro do topo é própria do CBT.

## Direitos

O código está publicado aqui como portfólio. A marca, o logo, as fotos e os textos do site pertencem ao Cerrado Bike Trilhas e não podem ser reutilizados sem autorização do grupo.
