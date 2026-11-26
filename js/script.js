/* =========================================================
   Cerrado Bike Trilhas: script do site
   Sem dependências. Os dados vêm dos arquivos em /dados.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var INSTAGRAM = "https://www.instagram.com/cerradobiketrilhas";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- utilitários ---------- */

  // Um texto entre colchetes, como "[HORÁRIOS]", é um placeholder a preencher.
  function ehPlaceholder(valor) {
    return typeof valor === "string" && /^\s*\[.*\]\s*$/.test(valor);
  }

  function vazio(valor) {
    return valor === undefined || valor === null || (typeof valor === "string" && valor.trim() === "");
  }

  function el(tag, classe, texto) {
    var node = document.createElement(tag);
    if (classe) node.className = classe;
    if (texto !== undefined && texto !== null) definirTexto(node, texto);
    return node;
  }

  function definirTexto(node, valor) {
    node.textContent = String(valor);
    node.classList.toggle("ph", ehPlaceholder(valor));
  }

  function svgIcone(caminhos) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "icone");
    svg.setAttribute("aria-hidden", "true");
    caminhos.forEach(function (d) {
      var p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  var ICONES = {
    relogio: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 7v5l3 2"],
    pin: ["M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z", "M12 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"],
    trilha: ["M4 20c3-1 4-4 8-5s5-4 3-6-6-1-5-4 4-2 6-2"],
    whatsapp: ["M4 20l1.3-3.9A8 8 0 1 1 8 19.1z"],
    instagram: ["M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3z", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M17.3 6.7h.01"],
    bike: ["M5.5 17.5a3.5 3.5 0 1 0 0-.01z", "M18.5 17.5a3.5 3.5 0 1 0 0-.01z", "M5.5 17.5L9 10h6l3.5 7.5M9 10l3 7.5L15 10M8 7h3M14 7h2l-1 3"],
    corrida: ["M14.5 4.5a1.5 1.5 0 1 0 0 .01z", "M8 21l3-6 3 2v4M7 12l3-4 4 1 2 3h3M11 15l-1-3"]
  };

  var USOS = { bike: "Bike", corrida: "Corrida e caminhada" };

  var moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function dinheiro(valor) {
    return typeof valor === "number" ? moeda.format(valor) : String(valor);
  }

  // Monta uma foto em WebP com fallback, ou um placeholder [FOTO: ...] se não houver arquivo.
  function foto(dados, classe, descricaoPadrao) {
    var src = dados.foto;
    if (vazio(src) || ehPlaceholder(src)) {
      var ph = el("p", "foto-ph" + (classe ? " " + classe + "--ph" : ""));
      ph.textContent = "[FOTO: " + (dados.foto_descricao || descricaoPadrao) + "]";
      return ph;
    }
    var picture = el("picture", classe);
    if (/\.webp$/i.test(src) && dados.foto_fallback) {
      var source = el("source");
      source.srcset = src;
      source.type = "image/webp";
      picture.appendChild(source);
    }
    var img = el("img");
    img.src = /\.webp$/i.test(src) && dados.foto_fallback ? dados.foto_fallback : src;
    img.alt = dados.foto_alt || dados.nome || "";
    img.width = 800;
    img.height = 600;
    img.loading = "lazy";
    img.decoding = "async";
    picture.appendChild(img);
    return picture;
  }

  function carregarJSON(caminho) {
    return fetch(caminho, { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error(caminho + ": " + r.status);
        return r.json();
      })
      .catch(function (erro) {
        console.warn("[CBT] Não foi possível ler " + caminho, erro);
        return null;
      });
  }

  function obter(obj, caminho) {
    return caminho.split(".").reduce(function (acc, chave) {
      return acc && acc[chave] !== undefined ? acc[chave] : undefined;
    }, obj);
  }

  /* ---------- service worker antigo ---------- */
  // A versão anterior do site deixava páginas antigas em cache. Removemos isso.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
    }).catch(function () {});
    if (window.caches && caches.keys) {
      caches.keys().then(function (chaves) {
        chaves.forEach(function (c) { caches.delete(c); });
      }).catch(function () {});
    }
  }

  /* ---------- menu ---------- */
  var botaoMenu = document.querySelector(".topo__botao");
  var menu = document.getElementById("menu");
  var topo = document.getElementById("topo");

  function abrirMenu(abrir) {
    botaoMenu.setAttribute("aria-expanded", String(abrir));
    botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("menu--aberto", abrir);
    if (abrir) {
      var primeiro = menu.querySelector("a");
      if (primeiro) primeiro.focus();
    }
  }

  if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", function () {
      abrirMenu(botaoMenu.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) abrirMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("menu--aberto")) {
        abrirMenu(false);
        botaoMenu.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (menu.classList.contains("menu--aberto") && !topo.contains(e.target)) abrirMenu(false);
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches) abrirMenu(false);
    });
  }

  // Sombra no header ao rolar
  var rolou = false;
  window.addEventListener("scroll", function () {
    var agora = window.scrollY > 8;
    if (agora !== rolou) {
      rolou = agora;
      topo.classList.toggle("topo--rolou", agora);
    }
  }, { passive: true });

  // Item ativo do menu
  if ("IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(document.querySelectorAll(".menu__lista a"));
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var id = entrada.target.id;
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) {
      var alvo = document.querySelector(a.getAttribute("href"));
      if (alvo) observador.observe(alvo);
    });
  }

  /* ---------- ano no rodapé ---------- */
  document.querySelectorAll("[data-ano]").forEach(function (n) {
    n.textContent = new Date().getFullYear();
  });

  /* ---------- copiar Pix ---------- */
  document.querySelectorAll("[data-copiar]").forEach(function (botao) {
    var campo = document.getElementById(botao.getAttribute("data-copiar"));
    var rotulo = botao.querySelector("[data-copiar-rotulo]");
    var feedback = document.querySelector("[data-copiar-feedback]");
    var timer;

    function avisar(ok) {
      clearTimeout(timer);
      botao.classList.toggle("copiado", ok);
      rotulo.textContent = ok ? "Copiado!" : "Copiar";
      feedback.textContent = ok
        ? "Código copiado. Agora é só colar no app do seu banco."
        : "Não deu para copiar. Toque no código, selecione tudo e copie.";
      timer = setTimeout(function () {
        botao.classList.remove("copiado");
        rotulo.textContent = "Copiar";
        feedback.textContent = "";
      }, 4000);
    }

    botao.addEventListener("click", function () {
      var texto = campo.value.trim();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(texto).then(function () { avisar(true); }, copiarAntigo);
      } else {
        copiarAntigo();
      }
      function copiarAntigo() {
        campo.focus();
        campo.select();
        campo.setSelectionRange(0, texto.length);
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        avisar(ok);
      }
    });

    campo.addEventListener("focus", function () { campo.select(); });
  });

  /* ---------- renderização dos dados ---------- */

  function preencherCampos(dados) {
    document.querySelectorAll("[data-campo]").forEach(function (node) {
      var valor = obter(dados, node.getAttribute("data-campo"));
      if (!vazio(valor)) definirTexto(node, valor);
      else node.classList.toggle("ph", ehPlaceholder(node.textContent));
    });
  }

  function linkWhatsApp(base, mensagem) {
    try {
      var url = new URL(base);
      if (mensagem && !url.searchParams.has("text")) url.searchParams.set("text", mensagem);
      return url.toString();
    } catch (e) {
      return null;
    }
  }

  function whatsappValido(link) {
    return typeof link === "string" && /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//.test(link);
  }

  function aplicarWhatsApp(site) {
    var link = site && site.whatsapp;
    if (!whatsappValido(link)) return; // sem número: os botões já vêm prontos para o Instagram no HTML
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
      a.href = linkWhatsApp(link, a.getAttribute("data-whatsapp")) || link;
      var rotulo = a.querySelector("[data-whatsapp-rotulo]");
      if (rotulo && rotulo.dataset.rotuloWhatsapp) rotulo.textContent = rotulo.dataset.rotuloWhatsapp;
      var icone = a.querySelector("svg.icone");
      if (icone) icone.replaceWith(svgIcone(ICONES.whatsapp));
    });
  }

  function renderMarcos(site) {
    var lista = document.querySelector('[data-lista="marcos"]');
    if (!lista || !site || !Array.isArray(site.marcos) || !site.marcos.length) return;
    lista.textContent = "";
    site.marcos.forEach(function (m) {
      var li = el("li");
      li.appendChild(el("span", "linha-tempo__ano", m.ano));
      li.appendChild(el("span", "", m.texto));
      lista.appendChild(li);
    });
  }

  function renderHero(site) {
    var hero = site && site.hero;
    var fundo = document.querySelector("[data-hero-fundo]");
    if (!hero || !fundo) return;

    var temPoster = !vazio(hero.poster) && !ehPlaceholder(hero.poster);
    var conexao = navigator.connection || {};
    var conexaoLenta = conexao.saveData || /(2g|3g)$/.test(conexao.effectiveType || "");
    var podeVideo = !vazio(hero.video) && !ehPlaceholder(hero.video) && !reduzMovimento && !conexaoLenta;

    if (!temPoster && !podeVideo) return;

    function trocarFundo(midia) {
      midia.classList.add("hero__midia");
      fundo.insertBefore(midia, fundo.firstChild);
      var ph = fundo.querySelector(".foto-ph--hero");
      if (ph) ph.remove();
    }

    if (podeVideo) {
      var video = document.createElement("video");
      video.muted = true;
      video.defaultMuted = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.preload = "metadata";
      video.setAttribute("aria-hidden", "true");
      if (temPoster) video.poster = hero.poster;
      video.src = hero.video;
      video.addEventListener("error", function () { video.remove(); });
      trocarFundo(video);
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      var img = el("img");
      img.src = hero.poster;
      img.alt = "";
      img.width = 1600;
      img.height = 900;
      img.decoding = "async";
      img.setAttribute("fetchpriority", "high");
      trocarFundo(img);
    }
  }

  /* ----- Trilhas: um caminho de terra que desce a página ----- */
  var NIVEIS = [
    { id: "verde", nome: "Iniciante" },
    { id: "azul", nome: "Intermediária" },
    { id: "vermelho", nome: "Avançada" },
    { id: "preto", nome: "Expert" }
  ];
  var NIVEL_POR_ID = {};
  NIVEIS.forEach(function (n) { NIVEL_POR_ID[n.id] = n; });

  // Símbolos de dificuldade (padrão internacional de trilhas). Conteúdo fixo, não vem do JSON.
  var SIMBOLOS = {
    verde: '<circle cx="12" cy="12" r="9"/>',
    azul: '<rect x="3.5" y="3.5" width="17" height="17" rx="1"/>',
    vermelho: '<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>',
    preto: '<path d="M7 4.5 13 12 7 19.5 1 12zM17 4.5 23 12l-6 7.5L11 12z"/>'
  };

  function simbolo(nivel, classe) {
    var span = el("span", classe);
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 24 24">' + SIMBOLOS[nivel] + "</svg>";
    return span;
  }

  function nivelDe(t) {
    return NIVEL_POR_ID[t.dificuldade] ? t.dificuldade : "verde";
  }

  // No computador, a curva abre mais conforme a trilha fica mais difícil.
  var CURVA = { verde: 70, azul: 100, vermelho: 125, preto: 150 };

  function renderTrilhas(dados) {
    var lista = document.querySelector('[data-lista="trilhas"]');
    var percurso = document.querySelector("[data-percurso]");
    if (!lista || !percurso) return;
    var trilhas = (dados && dados.trilhas) || [];
    lista.textContent = "";
    if (!trilhas.length) {
      lista.appendChild(el("li", "vazio", "Lista de trilhas em atualização. Pergunte no Instagram."));
      return;
    }

    // Da mais fácil para a mais difícil, mantendo a ordem do arquivo dentro de cada cor.
    var ordem = { verde: 0, azul: 1, vermelho: 2, preto: 3 };
    trilhas.map(function (t, i) { return { t: t, i: i }; })
      .sort(function (a, b) { return (ordem[nivelDe(a.t)] - ordem[nivelDe(b.t)]) || (a.i - b.i); })
      .forEach(function (x, i) {
        var t = x.t;
        var nivel = nivelDe(t);
        var li = el("li", "parada parada--" + nivel + (i % 2 ? " parada--dir" : " parada--esq"));
        // pequena variação para o caminho não ficar certinho demais
        li.style.setProperty("--amp", (CURVA[nivel] + (((i * 37) % 11) - 5) * 3) + "px");
        li.appendChild(simbolo(nivel, "parada__marco"));

        var texto = el("div", "parada__texto");
        texto.appendChild(el("h3", "parada__nome", t.nome));
        var info = el("p", "parada__info");
        info.appendChild(el("span", "parada__nivel", NIVEL_POR_ID[nivel].nome));
        if (!vazio(t.distancia_km)) {
          info.appendChild(el("span", "parada__km", typeof t.distancia_km === "number"
            ? t.distancia_km.toLocaleString("pt-BR") + " km" : t.distancia_km));
        }
        (Array.isArray(t.usos) ? t.usos : []).forEach(function (u) {
          if (!USOS[u]) return;
          var uso = el("span", "parada__uso");
          uso.title = USOS[u];
          uso.appendChild(svgIcone(ICONES[u]));
          uso.appendChild(el("span", "sr", ", " + USOS[u]));
          info.appendChild(uso);
        });
        texto.appendChild(info);
        if (!vazio(t.descricao)) texto.appendChild(el("p", "parada__desc", t.descricao));
        li.appendChild(texto);
        lista.appendChild(li);
      });

    var legenda = document.querySelector("[data-legenda]");
    if (legenda) {
      legenda.textContent = "";
      [["bike", "Liberada para bike"], ["corrida", "Também para corrida e caminhada"]].forEach(function (u) {
        var item = el("span", "legenda__item");
        item.appendChild(svgIcone(ICONES[u[0]]));
        item.appendChild(document.createTextNode(u[1]));
        legenda.appendChild(item);
      });
    }

    montarPercurso(percurso, lista);
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  // Desenha a trilha de terra ligando os marcos e faz a bike descer conforme a rolagem.
  function montarPercurso(percurso, lista) {
    var svg = percurso.querySelector("[data-percurso-svg]");
    var ciclista = percurso.querySelector("[data-ciclista]");
    var animar = !reduzMovimento && !!ciclista;
    var marcos = [], amostras = [], comprimento = 0, rastro = null, ultimaGeometria = "";

    function desenhar() {
      var caixa = percurso.getBoundingClientRect();
      var W = caixa.width, H = caixa.height;
      marcos = Array.prototype.map.call(lista.querySelectorAll(".parada__marco"), function (m) {
        var r = m.getBoundingClientRect();
        return { el: m, x: r.left + r.width / 2 - caixa.left, y: r.top + r.height / 2 - caixa.top };
      });
      if (!marcos.length || !W || !H) return;

      // Redesenhar é caro (centenas de getPointAtLength). O ResizeObserver e o
      // fonts.ready disparam logo na carga; se nada mudou de lugar, só move a bike.
      var geometria = [W, H].concat(Array.prototype.map.call(
        lista.querySelectorAll(".parada__texto, .parada__marco"),
        function (t) { var r = t.getBoundingClientRect(); return [r.left - caixa.left, r.top - caixa.top, r.width, r.height].join(","); }
      )).join(";");
      if (geometria === ultimaGeometria) { atualizar(); return; }
      ultimaGeometria = geometria;

      // A trilha entra por cima, passa por todos os marcos e sai por baixo.
      // Cada trecho é uma curva em "S" (tangentes verticais), como uma descida em zigue-zague.
      var pontos = [{ x: marcos[0].x, y: 0 }].concat(marcos, [{ x: marcos[marcos.length - 1].x, y: H }]);
      var d = "M" + pontos[0].x.toFixed(1) + " 0";
      for (var i = 1; i < pontos.length; i++) {
        var a = pontos[i - 1], b = pontos[i], k = b.y - a.y;
        d += " C" + [a.x, a.y + k, b.x, b.y - k, b.x, b.y].map(function (v) { return v.toFixed(1); }).join(" ");
      }

      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.textContent = "";

      // some suavemente nas pontas
      var borda = Math.min(0.25, 56 / H);
      var defs = svgEl("defs", {});
      var grad = svgEl("linearGradient", { id: "percurso-esmaece", x1: 0, y1: 0, x2: 0, y2: H, gradientUnits: "userSpaceOnUse" });
      [[0, 0], [borda, 1], [1 - borda, 1], [1, 0]].forEach(function (p) {
        grad.appendChild(svgEl("stop", { offset: p[0], "stop-color": "#fff", "stop-opacity": p[1] }));
      });
      var mascara = svgEl("mask", { id: "percurso-mascara", maskUnits: "userSpaceOnUse", x: -60, y: 0, width: W + 120, height: H });
      mascara.appendChild(svgEl("rect", { x: -60, y: 0, width: W + 120, height: H, fill: "url(#percurso-esmaece)" }));
      defs.appendChild(grad);
      defs.appendChild(mascara);
      svg.appendChild(defs);

      var g = svgEl("g", { mask: "url(#percurso-mascara)" });
      g.appendChild(svgEl("path", { d: d, class: "percurso__mato" }));
      var capim = svgEl("g", { class: "percurso__capim" });
      g.appendChild(capim);
      var terra = svgEl("path", { d: d, class: "percurso__terra" });
      g.appendChild(terra);
      g.appendChild(svgEl("path", { d: d, class: "percurso__sulco" }));
      g.appendChild(svgEl("path", { d: d, class: "percurso__pedras" }));
      svg.appendChild(g);
      comprimento = terra.getTotalLength();

      // tufos de capim nas margens, sem invadir os nomes
      var textos = Array.prototype.map.call(lista.querySelectorAll(".parada__texto, .parada__marco"), function (t) {
        var r = t.getBoundingClientRect();
        return { l: r.left - caixa.left - 8, r: r.right - caixa.left + 8, t: r.top - caixa.top - 8, b: r.bottom - caixa.top + 8 };
      });
      var lado = 1;
      for (var s = 36; s < comprimento - 36; s += 46) {
        var p = terra.getPointAtLength(s), q = terra.getPointAtLength(s + 1);
        var dx = q.x - p.x, dy = q.y - p.y, n = Math.sqrt(dx * dx + dy * dy) || 1;
        var tx = p.x - (dy / n) * 18 * lado, ty = p.y + (dx / n) * 18 * lado;
        lado = -lado;
        if (tx < 6 || tx > W - 6) continue;
        if (textos.some(function (r) { return tx > r.l && tx < r.r && ty > r.t && ty < r.b; })) continue;
        var alto = 7 + ((s / 46) % 3) * 2;
        capim.appendChild(svgEl("path", {
          d: "M" + (tx - 5).toFixed(1) + " " + (ty + 3).toFixed(1) +
            "l2 -" + alto * 0.7 + "l1.5 " + alto * 0.7 + "l1.5 -" + alto + "l1.5 " + alto + "l1.5 -" + alto * 0.7 + "l2 " + alto * 0.7 + "z"
        }));
      }

      if (animar) {
        rastro = svgEl("path", { d: d, class: "percurso__rastro" });
        rastro.style.strokeDasharray = comprimento.toFixed(1);
        g.appendChild(rastro);
        // tabela de pontos para achar rápido onde a bike está a cada rolagem
        amostras = [];
        var N = Math.max(200, Math.round(comprimento / 6));
        for (var j = 0; j <= N; j++) {
          var sj = (comprimento * j) / N, pt = terra.getPointAtLength(sj);
          amostras.push({ s: sj, x: pt.x, y: pt.y });
        }
        ciclista.hidden = false;
      }
      atualizar();
    }

    function atualizar() {
      if (!animar || !amostras.length) return;
      var caixa = percurso.getBoundingClientRect();
      var alvo = window.innerHeight * 0.58 - caixa.top;
      alvo = Math.max(marcos[0].y - 44, Math.min(marcos[marcos.length - 1].y + 12, alvo));
      // a trilha sempre desce, então dá para buscar pela altura
      var lo = 0, hi = amostras.length - 1;
      while (hi - lo > 1) {
        var meio = (lo + hi) >> 1;
        if (amostras[meio].y < alvo) lo = meio; else hi = meio;
      }
      var A = amostras[lo], B = amostras[hi];
      var f = B.y > A.y ? (alvo - A.y) / (B.y - A.y) : 0;
      var x = A.x + (B.x - A.x) * f, y = A.y + (B.y - A.y) * f, s = A.s + (B.s - A.s) * f;
      ciclista.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      if (Math.abs(B.x - A.x) > 0.4) ciclista.classList.toggle("percurso__ciclista--volta", B.x < A.x);
      rastro.style.strokeDashoffset = (comprimento - s).toFixed(1);
      marcos.forEach(function (m) { m.el.classList.toggle("passou", m.y <= y + 2); });
    }

    // um quadro de animação por vez para cada tarefa (redesenhar ou só mover a bike)
    function agendador(fn) {
      var pendente = false;
      return function () {
        if (pendente) return;
        pendente = true;
        requestAnimationFrame(function () { pendente = false; fn(); });
      };
    }
    var redesenhar = agendador(desenhar), mover = agendador(atualizar);

    if (ciclista) ciclista.hidden = true;
    desenhar();
    if ("ResizeObserver" in window) new ResizeObserver(redesenhar).observe(percurso);
    else window.addEventListener("resize", redesenhar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redesenhar);
    if (animar) window.addEventListener("scroll", mover, { passive: true });
  }

  /* ----- Galeria de fotos e vídeos ----- */
  var ICONE_PLAY = ["M8 5.5v13l11-6.5z"];
  var ICONE_FORA = ["M7 17L17 7M9 7h8v8"];

  function ehLinkExterno(v) { return typeof v === "string" && /^https?:\/\//.test(v); }

  function renderGaleria(dados) {
    var lista = document.querySelector('[data-lista="galeria"]');
    var secao = document.getElementById("galeria");
    if (!lista || !secao) return;
    var itens = ((dados && dados.itens) || []).filter(function (i) { return i && (i.tipo === "foto" || i.tipo === "video"); });
    lista.textContent = "";
    if (!itens.length) { secao.hidden = true; return; }

    var abriveis = [];

    itens.forEach(function (item) {
      var li = el("li", "galeria__item" + (item.tipo === "video" ? " galeria__item--video" : ""));
      var temArquivo = !vazio(item.arquivo) && !ehPlaceholder(item.arquivo);

      if (!temArquivo) {
        // espaço reservado, ainda sem arquivo
        var ph = el("p", "foto-ph galeria__ph");
        ph.textContent = !vazio(item.legenda) ? item.legenda : (item.tipo === "video" ? "[VÍDEO]" : "[FOTO]");
        li.appendChild(ph);
        lista.appendChild(li);
        return;
      }

      var externo = ehLinkExterno(item.arquivo);
      var gatilho;
      if (externo) {
        // vídeo do Instagram/YouTube: abre o link em nova aba
        gatilho = el("a", "galeria__gatilho");
        gatilho.href = item.arquivo;
        gatilho.target = "_blank";
        gatilho.rel = "noopener";
      } else {
        gatilho = el("button", "galeria__gatilho");
        gatilho.type = "button";
        var indice = abriveis.length;
        abriveis.push(item);
        gatilho.addEventListener("click", function () { abrirVisor(indice, gatilho); });
      }
      gatilho.setAttribute("aria-label", (item.tipo === "video" ? "Ver vídeo: " : "Ampliar foto: ") +
        (item.legenda || item.alt || "") + (externo ? " (abre em nova aba)" : ""));

      var mini = !vazio(item.miniatura) ? item.miniatura : (item.tipo === "foto" ? item.arquivo : "");
      if (mini) {
        var img = el("img");
        img.src = mini;
        img.alt = "";
        img.width = 700;
        img.height = 700;
        img.loading = "lazy";
        img.decoding = "async";
        gatilho.appendChild(img);
      } else {
        gatilho.appendChild(el("span", "galeria__sem-capa"));
      }

      if (item.tipo === "video") {
        var play = el("span", "galeria__play");
        play.appendChild(svgIcone(externo ? ICONE_FORA : ICONE_PLAY));
        gatilho.appendChild(play);
      }
      if (!vazio(item.legenda)) gatilho.appendChild(el("span", "galeria__legenda", item.legenda));

      li.appendChild(gatilho);
      lista.appendChild(li);
    });

    /* janela ampliada */
    var visor = document.querySelector("[data-visor]");
    if (!visor || typeof visor.showModal !== "function") return;
    var palco = visor.querySelector("[data-visor-palco]");
    var legenda = visor.querySelector("[data-visor-legenda]");
    var passos = visor.querySelectorAll("[data-visor-passo]");
    var atual = 0;
    var origem = null;

    function mostrar(i) {
      atual = (i + abriveis.length) % abriveis.length;
      var item = abriveis[atual];
      palco.textContent = "";
      // vídeo curto salvo como animação (WebP/GIF) abre como imagem, tocando em loop
      var animacao = item.tipo === "video" && /\.(webp|gif)$/i.test(item.arquivo);
      if (item.tipo === "video" && !animacao) {
        var v = document.createElement("video");
        v.src = item.arquivo;
        v.controls = true;
        v.playsInline = true;
        v.preload = "metadata";
        if (!vazio(item.miniatura)) v.poster = item.miniatura;
        palco.appendChild(v);
      } else {
        var picture = el("picture");
        if (/\.webp$/i.test(item.arquivo) && item.arquivo_fallback) {
          var source = el("source");
          source.srcset = item.arquivo;
          source.type = "image/webp";
          picture.appendChild(source);
        }
        var img = el("img");
        img.src = /\.webp$/i.test(item.arquivo) && item.arquivo_fallback ? item.arquivo_fallback : item.arquivo;
        img.alt = item.alt || item.legenda || "";
        if (animacao) img.className = "visor__animacao";
        picture.appendChild(img);
        palco.appendChild(picture);
      }
      legenda.textContent = item.legenda || "";
      legenda.hidden = vazio(item.legenda);
    }

    function abrirVisor(i, botao) {
      origem = botao;
      passos.forEach(function (b) { b.hidden = abriveis.length < 2; });
      mostrar(i);
      visor.showModal();
      document.documentElement.classList.add("visor-aberto");
    }

    visor.addEventListener("close", function () {
      palco.textContent = ""; // para o vídeo, se houver
      document.documentElement.classList.remove("visor-aberto");
      if (origem) origem.focus();
    });
    visor.querySelector("[data-visor-fechar]").addEventListener("click", function () { visor.close(); });
    passos.forEach(function (b) {
      b.addEventListener("click", function () { mostrar(atual + Number(b.dataset.visorPasso)); });
    });
    // clique fora da imagem fecha
    visor.addEventListener("click", function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener("keydown", function (e) {
      if (abriveis.length < 2) return;
      if (e.key === "ArrowRight") mostrar(atual + 1);
      if (e.key === "ArrowLeft") mostrar(atual - 1);
    });
    // arrastar para o lado no celular
    var x0 = null;
    palco.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    palco.addEventListener("touchend", function (e) {
      if (x0 === null || abriveis.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  function renderMeta(dados) {
    var bloco = document.querySelector("[data-meta]");
    if (!bloco || !dados) return;
    var meta = Number(dados.meta);
    var arrecadado = Number(dados.arrecadado);
    // Só mostra com valores reais (maiores que zero).
    if (!(meta > 0) || !(arrecadado > 0)) return;

    var pct = Math.min(100, Math.round((arrecadado / meta) * 100));
    if (!vazio(dados.referente) && !ehPlaceholder(dados.referente)) {
      bloco.querySelector("[data-meta-referente]").textContent = dados.referente;
    }
    bloco.querySelector("[data-meta-arrecadado]").textContent = moeda.format(arrecadado);
    bloco.querySelector("[data-meta-total]").textContent = moeda.format(meta);
    var barra = bloco.querySelector(".meta__barra");
    barra.setAttribute("aria-valuenow", String(pct));
    barra.setAttribute("aria-valuetext", pct + "% da meta");
    bloco.hidden = false;
    requestAnimationFrame(function () {
      bloco.querySelector("[data-meta-barra]").style.width = pct + "%";
    });
  }

  function renderLoja(dados, site) {
    var lista = document.querySelector('[data-lista="loja"]');
    if (!lista) return;
    var itens = (dados && dados.itens) || [];
    var secao = document.getElementById("loja");
    lista.textContent = "";
    if (!itens.length) {
      secao.hidden = true;
      return;
    }
    var whats = site && whatsappValido(site.whatsapp) ? site.whatsapp : null;

    itens.forEach(function (item) {
      var li = el("li", "produto");
      li.appendChild(foto(item, "produto__foto", ehPlaceholder(item.nome) ? "item do grupo" : item.nome));
      var corpo = el("div", "produto__corpo");
      corpo.appendChild(el("h3", "", item.nome));
      if (!vazio(item.preco)) corpo.appendChild(el("p", "produto__preco", dinheiro(item.preco)));
      if (!vazio(item.descricao)) corpo.appendChild(el("p", "", item.descricao));

      var a = el("a", "botao botao--terra");
      a.target = "_blank";
      a.rel = "noopener";
      if (whats) {
        var nome = ehPlaceholder(item.nome) ? "um item do grupo" : item.nome;
        a.href = linkWhatsApp(whats, "Oi! Quero comprar: " + nome + ".") || whats;
        a.appendChild(svgIcone(ICONES.whatsapp));
        a.appendChild(document.createTextNode("Pedir pelo WhatsApp"));
      } else {
        a.href = INSTAGRAM;
        a.appendChild(document.createTextNode("Pedir pelo Instagram"));
      }
      corpo.appendChild(a);
      li.appendChild(corpo);
      lista.appendChild(li);
    });
  }

  function tabelaConta(titulo, linhas, total) {
    var bloco = el("div", "conta");
    bloco.appendChild(el("h3", "", titulo));
    var tabela = el("table");
    var thead = el("thead");
    var trh = el("tr");
    trh.appendChild(el("th", "", "Descrição"));
    trh.appendChild(el("th", "", "Valor"));
    thead.appendChild(trh);
    tabela.appendChild(thead);
    var tbody = el("tbody");
    linhas.forEach(function (l) {
      var tr = el("tr");
      var td = el("td", "", l.descricao);
      if (!vazio(l.data)) td.appendChild(el("span", "conta__data", l.data));
      tr.appendChild(td);
      tr.appendChild(el("td", "", dinheiro(Number(l.valor))));
      tbody.appendChild(tr);
    });
    tabela.appendChild(tbody);
    var tfoot = el("tfoot");
    var trf = el("tr");
    trf.appendChild(el("td", "", "Total"));
    trf.appendChild(el("td", "", moeda.format(total)));
    tfoot.appendChild(trf);
    tabela.appendChild(tfoot);
    bloco.appendChild(tabela);
    return bloco;
  }

  function renderTransparencia(dados) {
    var secao = document.getElementById("transparencia");
    if (!secao || !dados) return;
    function validas(lista) {
      return (Array.isArray(lista) ? lista : []).filter(function (l) {
        return l && !vazio(l.descricao) && !ehPlaceholder(l.descricao) && Number(l.valor) > 0;
      });
    }
    var entradas = validas(dados.entradas);
    var saidas = validas(dados.saidas);
    // Sem dados reais, a seção continua escondida.
    if (!entradas.length && !saidas.length) return;

    var soma = function (lista) {
      return lista.reduce(function (t, l) { return t + Number(l.valor); }, 0);
    };
    var area = secao.querySelector("[data-transparencia]");
    area.textContent = "";
    if (entradas.length) area.appendChild(tabelaConta("Entradas", entradas, soma(entradas)));
    if (saidas.length) area.appendChild(tabelaConta("Saídas", saidas, soma(saidas)));

    var periodo = secao.querySelector("[data-transparencia-periodo]");
    var partes = [];
    if (!vazio(dados.periodo)) partes.push("Período: " + dados.periodo + ".");
    if (!vazio(dados.atualizado_em)) partes.push("Atualizado em " + dados.atualizado_em + ".");
    periodo.textContent = partes.join(" ");

    if (!vazio(dados.comprovantes) && /^https?:\/\//.test(dados.comprovantes)) {
      var nota = el("p", "contas__nota");
      var a = el("a", "", "Ver comprovantes");
      a.href = dados.comprovantes;
      a.target = "_blank";
      a.rel = "noopener";
      nota.appendChild(a);
      area.appendChild(nota);
    }
    secao.hidden = false;
  }

  /* ---------- aviso ao abrir o arquivo direto ---------- */
  // Aberto com dois cliques (file://), o navegador bloqueia a leitura de /dados.
  if (location.protocol === "file:") {
    var aviso = el("p", "aviso-local",
      "Você abriu o arquivo direto do computador, e assim o navegador não carrega as trilhas, a galeria e a loja. " +
      "Para ver o site completo, rode \"python3 -m http.server 8000\" na pasta do projeto e abra http://localhost:8000.");
    aviso.setAttribute("role", "alert");
    document.body.insertBefore(aviso, document.body.firstChild);
  }

  /* ---------- carga ---------- */
  Promise.all([
    carregarJSON("dados/site.json"),
    carregarJSON("dados/trilhas.json"),
    carregarJSON("dados/doacoes.json"),
    carregarJSON("dados/loja.json"),
    carregarJSON("dados/transparencia.json"),
    carregarJSON("dados/galeria.json")
  ]).then(function (r) {
    var site = r[0], trilhas = r[1], doacoes = r[2], loja = r[3], transparencia = r[4], galeria = r[5];
    var tarefas = [
      function () { preencherCampos(Object.assign({}, trilhas || {}, site || {})); },
      function () { aplicarWhatsApp(site); },
      function () { renderHero(site); },
      function () { renderMarcos(site); },
      function () { renderTrilhas(trilhas); },
      function () { renderGaleria(galeria); },
      function () { renderMeta(doacoes); },
      function () { renderLoja(loja, site); },
      function () { renderTransparencia(transparencia); }
    ];
    // Um erro num arquivo não derruba o resto da página.
    tarefas.forEach(function (t) {
      try { t(); } catch (e) { console.error("[CBT]", e); }
    });
  });
})();
