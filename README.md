# Site do Cerrado Bike Trilhas

Site oficial do CBT: https://ppedrogomes18.github.io/cbt-site/

Para atualizar o site, você **não precisa mexer no código**. Tudo que muda com frequência está nos arquivos da pasta `dados/`.

## Como editar (pelo navegador, sem instalar nada)

1. Entre no repositório no GitHub e abra a pasta `dados/`.
2. Clique no arquivo que quer mudar e depois no lápis (✏️ "Edit this file").
3. Altere só o texto **entre aspas**. Não apague aspas, vírgulas, `{ }` nem `[ ]`.
4. Clique em **Commit changes**. Em 1 ou 2 minutos o site atualiza.

> Dica: se o site parar de mostrar uma seção depois da edição, provavelmente faltou uma vírgula ou uma aspa. Cole o conteúdo em https://jsonlint.com para achar o erro.

**Placeholders:** todo texto entre colchetes, como `"[HORÁRIOS]"`, aparece no site com uma borda tracejada, para lembrar que ainda falta preencher. Troque pelo texto real, sem os colchetes.

---

## Os arquivos

### `dados/eventos.json`: eventos
```json
{
  "eventos": [
    {
      "titulo": "Intervenção na trilha do Ipê",
      "data": "2026-11-15",
      "data_fim": "",
      "horario": "7h",
      "local": "Ponto de encontro de sempre",
      "descricao": "Traga luva e garrafa d'água.",
      "link": "https://www.instagram.com/p/xxxx",
      "link_texto": "Ver no Instagram"
    }
  ]
}
```
- `data` sempre no formato **ano-mês-dia** (`2026-11-15`).
- `data_fim` só para eventos de mais de um dia. Senão deixe `""`.
- **Eventos que já passaram somem sozinhos.** Não precisa apagar.
- Sem nenhum evento futuro, o site mostra "Próximo evento em breve".
- Para mais de um evento, separe os blocos `{ ... }` com vírgula.

### `dados/trilhas.json`: trilhas e acesso
- `acesso`: se é gratuito e qualquer condição (ex.: `"Gratuito. Uso livre, respeitando as regras."`).
- Em cada trilha:
  - `nome`, `descricao`.
  - `distancia_km`: número **sem aspas** e com ponto, ex. `3.5` (aparece como "3,5 km").
  - `dificuldade`: `"verde"`, `"azul"`, `"vermelho"` ou `"preto"`.
  - `usos`: `["bike"]` ou `["bike", "corrida"]` (corrida e caminhada).
  - `foto`: caminho da foto, ex. `"img/trilhas/ipe.webp"`. Vazio = mostra um espaço reservado `[FOTO: ...]`.
  - `foto_fallback`: a mesma foto em JPG, ex. `"img/trilhas/ipe.jpg"` (para celulares antigos).
  - `foto_alt`: descrição curta da foto para quem usa leitor de tela.

### `dados/doacoes.json`: barra da meta
```json
{ "referente": "Meta de novembro", "meta": 1500, "arrecadado": 620 }
```
- Valores em reais, **sem aspas, sem R$ e sem ponto de milhar**.
- Se `meta` ou `arrecadado` for `0`, **a barra não aparece**. Use só com valores reais.

### `dados/transparencia.json`: prestação de contas
```json
{
  "periodo": "outubro de 2026",
  "atualizado_em": "05/11/2026",
  "entradas": [
    { "descricao": "Doações via Pix", "valor": 850.00 },
    { "descricao": "Venda de camisetas", "valor": 400.00 }
  ],
  "saidas": [
    { "descricao": "Enxadas e rastelos", "valor": 320.00, "data": "12/10/2026" }
  ],
  "comprovantes": "https://link-para-pasta-com-notas"
}
```
- **Se `entradas` e `saidas` estiverem vazias (`[]`), a seção inteira fica escondida.**
- Coloque só valores reais. Nada de exemplo.

### `dados/loja.json`: itens à venda
- `nome`, `preco` (número sem aspas, ex. `60`), `descricao`, `foto`, `foto_fallback`, `foto_alt`.
- O botão "Pedir pelo WhatsApp" usa o link de `whatsapp` do `site.json`.
- Com a lista vazia (`"itens": []`), a seção da loja some.

### `dados/galeria.json`: fotos e vídeos da Galeria
```json
{
  "itens": [
    {
      "tipo": "foto",
      "arquivo": "img/galeria/gaza.webp",
      "arquivo_fallback": "img/galeria/gaza.jpg",
      "miniatura": "img/galeria/gaza-mini.webp",
      "legenda": "Drop da Gaza",
      "alt": "Ciclista saltando um drop de terra no meio do Cerrado."
    },
    {
      "tipo": "video",
      "arquivo": "img/galeria/descida.mp4",
      "miniatura": "img/galeria/descida-capa.webp",
      "legenda": "Descida do Corguinho Novo"
    },
    {
      "tipo": "video",
      "arquivo": "https://www.instagram.com/reel/XXXX",
      "miniatura": "img/galeria/reel-capa.webp",
      "legenda": "Reel da última intervenção"
    }
  ]
}
```
- `tipo`: `"foto"` ou `"video"`.
- `arquivo`: a foto ou o vídeo. Pode ser um arquivo do site (`img/galeria/...`) ou um link do Instagram/YouTube, que abre numa nova aba.
- `miniatura`: a imagem que aparece na grade, de preferência **quadrada** (700×700, até 120 KB). Para vídeo, é a capa.
- `legenda` e `alt` (descrição da foto para quem usa leitor de tela).
- A **primeira** da lista aparece grande, em destaque.
- Vídeos no site: **MP4, até 15 MB e até 30 segundos**. Vídeos maiores ficam melhor no Instagram, usando o link.
- Um GIF ou WebP animado também pode ser `"video"`: abre em loop, sem som. Evite GIF direto, que é muito pesado. Converta para WebP animado (ex.: https://ezgif.com/gif-to-webp), até uns 2 MB.
- Item com `arquivo` vazio aparece como espaço reservado. Com a lista vazia (`"itens": []`), a seção some.

### `dados/site.json`: informações gerais
- `whatsapp`: link do WhatsApp, ex. `"https://wa.me/5561999999999"` (55 + DDD + número, só dígitos). Enquanto estiver vazio, os botões de WhatsApp levam ao Instagram.
- `pix_responsavel`: quem recebe o Pix e qual o papel no grupo. **Deve bater com o nome que aparece no app do banco ao pagar.**
- `voluntarios`: `dias`, `ponto_encontro`, `o_que_levar`.
- `marcos`: linha do tempo da seção "Nossa história" (`ano` e `texto`).
- `hero`: foto ou vídeo do topo.
  - `poster`: foto do topo, ex. `"img/hero.webp"` (1600×900, até 250 KB).
  - `video`: ex. `"img/hero.mp4"`. **Até 3 MB**, sem som, 10 a 20 segundos. Para comprimir, use o HandBrake (preset "Web > Gmail Small" e remova o áudio).
  - O vídeo não carrega para quem está com internet lenta, no modo economia de dados ou com "reduzir movimento" ligado. Essas pessoas veem só o `poster`.

---

## Fotos

- Salve em `img/` (ou `img/trilhas/`, `img/loja/`).
- Formato **WebP** (converta em https://squoosh.app) e uma cópia em JPG para o `foto_fallback`.
- Tamanho: 1200 px no lado maior, até 200 KB.

## Pix

O QR Code está em `img/pix-qrcode.svg` e o código copia-e-cola está em `index.html` (procure `pix-codigo`). Se a chave Pix mudar, os dois precisam ser trocados juntos. Peça ajuda a quem cuida do código.

## Testar no computador

O site lê os arquivos de `dados/`, então abrir o `index.html` com dois cliques não funciona. Na pasta do projeto, rode:

```
python3 -m http.server 8000
```

e abra http://localhost:8000.
