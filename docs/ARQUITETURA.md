# Arquitetura

Site estático (HTML, CSS e JavaScript puro, sem build) com três funções serverless na Vercel para as inscrições pagas.

## Onde roda

| Hospedagem | O que serve | Observações |
|---|---|---|
| GitHub Pages | Todo o repositório, a partir da raiz da `main` | Não executa `api/` e não aplica os headers do `vercel.json`. |
| Vercel (`cbt-site.vercel.app`) | Os mesmos arquivos estáticos + `api/*.js` como funções | `vercel.json` define HSTS, CSP e outros headers de segurança. |

As páginas de inscrição chamam `/api/...` no próprio domínio. Fora da Vercel (localhost, GitHub Pages) elas usam `https://cbt-site.vercel.app/api/...`, que só aceita as origens da lista de CORS (veja abaixo).

## Estrutura

```
*.html       páginas (ficam na raiz para não quebrar links)
css/         folhas de estilo
js/          scripts do navegador
img/         imagens, ícones e fotos da galeria
dados/       conteúdo editável da página principal (JSON)
api/         funções serverless da Vercel
docs/        documentação técnica
config.json  dados do evento, lidos pelas páginas antigas
sw.js        service worker de desligamento (precisa ficar na raiz)
```

## Páginas

Há duas gerações de página, cada uma com seu próprio CSS e JS.

**Página principal (atual)**

| Página | CSS | JS | Dados |
|---|---|---|---|
| `index.html` | `css/styles.css` + `css/alto.css` | `js/script.js` + `js/alto.js` (GSAP 3.15 via cdnjs) | `dados/*.json` |

`css/alto.css` aplica o visual do template Alto Coffee (MIT) por cima do `styles.css`, sem mudar o conteúdo. `js/alto.js` cuida do movimento: a descida do topo com a trilha-altímetro, os títulos letra a letra e os cards. Ele só liga com o GSAP carregado e sem "reduzir movimento"; senão a página fica no estado final, parada.

`js/script.js` monta as seções a partir de `dados/site.json`, `trilhas.json`, `doacoes.json`, `loja.json`, `transparencia.json` e `galeria.json`. Loja, galeria, prestação de contas e barra de meta somem quando estão vazias. O formato de cada arquivo está em [COMO-EDITAR.md](COMO-EDITAR.md).

**Páginas da versão anterior**

Todas carregam `css/style.css`, `js/config.js` (lê `config.json`), `js/script-security-bootstrap.js` e `js/script-optimized.js`. Duas delas têm scripts próprios:

| Página | Scripts extras |
|---|---|
| `inscricao.html` | `js/script-inscription.js` (formulário e pagamento), `js/script-inscricao-lista.js` (lista pública de inscritos) |
| `confirmacao.html` | `js/script-confirmation.js` (retorno do Mercado Pago) |
| `sobre.html`, `localizacao.html`, `doacoes.html`, `ajudar.html`, `transparencia.html`, `contato.html` | nenhum |

O `index.html` atual não tem links para essas páginas. `inscricao.html` e `confirmacao.html` continuam fazendo parte do fluxo de pagamento.

## Service worker

`sw.js` não guarda nada em cache. Uma versão antiga do site usava cache e mostrava conteúdo desatualizado; o arquivo atual apaga todos os caches e se desregistra. Ele precisa continuar em `/sw.js`, porque é esse endereço que o navegador consulta para atualizar um service worker antigo já instalado. `js/script.js` também remove registros e caches antigos ao carregar a página.

## Funções (`api/`)

| Rota | Método | O que faz |
|---|---|---|
| `/api/create-preference` | POST | Valida o formulário e cria a preferência de pagamento no Mercado Pago. O retorno vai para `confirmacao.html` (ou `inscricao.html`, se o pagamento falhar). |
| `/api/confirm-inscription` | POST | Recebe o webhook do Mercado Pago (com assinatura `x-signature`) e também a chamada de `confirmacao.html`. Consulta o pagamento, grava no Firestore (`inscricoes`) e envia e-mail pela Resend. |
| `/api/list-inscriptions` | GET | Devolve só os nomes dos inscritos confirmados, agrupados por categoria. |

`api/_lib/security.js` concentra CORS por lista de origens, rate limit em memória por IP (janela de 15 minutos) e headers. As origens padrão são `cerradobiketrilhas.com`, `www.cerradobiketrilhas.com` e `cbt-site.vercel.app`; outras entram por `ALLOWED_ORIGINS`.

### Variáveis de ambiente

| Variável | Uso |
|---|---|
| `MERCADO_PAGO_ACCESS_TOKEN` | Token privado do Mercado Pago |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Validação da assinatura do webhook |
| `PUBLIC_SITE_BASE_URL` (ou `SITE_URL`) | URL de retorno e do webhook. Padrão: `https://cbt-site.vercel.app` |
| `ALLOWED_ORIGINS` | Origens extras para CORS, separadas por vírgula |
| `INSCRIPTION_UNIT_PRICE` | Preço da inscrição. Padrão: 80 |
| `RESEND_API_KEY`, `RESEND_FROM` | E-mail de confirmação |

Modelo em [`.env.example`](../.env.example). Localmente, copie para `.env.local`, que o Git ignora.

## Fluxo da inscrição

1. `inscricao.html` envia o formulário para `/api/create-preference` e guarda os dados em `localStorage`.
2. O usuário paga no checkout do Mercado Pago.
3. O Mercado Pago redireciona para `confirmacao.html` e, em paralelo, chama o webhook `/api/confirm-inscription`.
4. `confirmacao.html` também chama `/api/confirm-inscription`, tentando de novo enquanto o pagamento (ex.: Pix) estiver pendente.
5. A função grava a inscrição no Firestore e envia o e-mail; a página mostra o resultado e limpa o `localStorage`.

## Segurança

- Nenhum script ou handler inline nos HTML, para a CSP do `vercel.json` funcionar sem `unsafe-inline`.
- Segredos só em variáveis de ambiente.
- Erros das funções não expõem stack trace.
- Antes de publicar: `npm audit` sem falhas altas ou críticas.

## Rodar localmente

```bash
python3 -m http.server 8000   # só o site estático
npx vercel dev                # site + funções (precisa de .env.local)
```
