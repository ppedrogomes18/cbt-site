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

  // Data "AAAA-MM-DD" lida no fuso local (evita o evento sumir um dia antes).
  function lerData(texto) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  function hoje() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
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
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
      if (whatsappValido(link)) {
        a.href = linkWhatsApp(link, a.getAttribute("data-whatsapp")) || link;
      } else {
        // Sem número cadastrado: o botão leva ao Instagram, com texto e ícone do Instagram.
        a.href = INSTAGRAM;
        var rotulo = a.querySelector("[data-whatsapp-rotulo]");
        if (rotulo) rotulo.textContent = "Fale com a gente no Instagram";
        var icone = a.querySelector("svg.icone");
        if (icone) icone.replaceWith(svgIcone(ICONES.instagram));
      }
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

  function renderTrilhas(dados) {
    var lista = document.querySelector('[data-lista="trilhas"]');
    if (!lista) return;
    var trilhas = (dados && dados.trilhas) || [];
    lista.textContent = "";
    if (!trilhas.length) {
      lista.appendChild(el("li", "vazio", "Lista de trilhas em atualização. Pergunte no Instagram."));
      return;
    }

    var NOMES = { verde: "Iniciante", azul: "Intermediária", vermelho: "Avançada", preto: "Expert" };

    trilhas.forEach(function (t) {
      var nivel = NOMES[t.dificuldade] ? t.dificuldade : "verde";
      var li = el("li", "trilha trilha--" + nivel);
      li.appendChild(foto(t, "trilha__foto", ehPlaceholder(t.nome) ? "trecho da trilha" : "trilha " + t.nome));

      var corpo = el("div", "trilha__corpo");
      corpo.appendChild(el("h3", "", t.nome));

      var dados_ = el("p", "trilha__dados");
      var selo = el("span", "selo selo--" + nivel);
      var forma = el("span", "selo__forma");
      forma.setAttribute("aria-hidden", "true");
      selo.appendChild(forma);
      selo.appendChild(document.createTextNode(NOMES[nivel]));
      dados_.appendChild(selo);

      if (!vazio(t.distancia_km)) {
        var km = el("span", "trilha__km");
        km.appendChild(svgIcone(ICONES.trilha));
        km.appendChild(el("span", "", typeof t.distancia_km === "number"
          ? t.distancia_km.toLocaleString("pt-BR") + " km"
          : t.distancia_km));
        dados_.appendChild(km);
      }
      corpo.appendChild(dados_);

      var usos = (Array.isArray(t.usos) ? t.usos : []).filter(function (u) { return USOS[u]; });
      if (usos.length) {
        var listaUsos = el("ul", "trilha__usos");
        listaUsos.setAttribute("aria-label", "Liberada para");
        usos.forEach(function (u) {
          var item = el("li");
          item.appendChild(svgIcone(ICONES[u]));
          item.appendChild(document.createTextNode(USOS[u]));
          listaUsos.appendChild(item);
        });
        corpo.appendChild(listaUsos);
      }

      if (!vazio(t.descricao)) corpo.appendChild(el("p", "trilha__desc", t.descricao));
      li.appendChild(corpo);
      lista.appendChild(li);
    });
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

  function renderEventos(dados) {
    var lista = document.querySelector('[data-lista="eventos"]');
    var aviso = document.querySelector('[data-vazio="eventos"]');
    if (!lista) return;
    var dia0 = hoje();

    var futuros = ((dados && dados.eventos) || [])
      .map(function (e) {
        var inicio = lerData(e.data);
        return { e: e, inicio: inicio, fim: lerData(e.data_fim) || inicio };
      })
      .filter(function (x) { return x.inicio && x.fim >= dia0; })
      .sort(function (a, b) { return a.inicio - b.inicio; });

    lista.textContent = "";
    if (!futuros.length) {
      lista.hidden = true;
      aviso.hidden = false;
      return;
    }

    var fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "short" });
    var fmtLongo = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });

    futuros.forEach(function (x) {
      var e = x.e;
      var li = el("li", "evento");

      var data = el("div", "evento__data");
      data.setAttribute("aria-hidden", "true");
      var dia = String(x.inicio.getDate());
      if (x.fim.getTime() !== x.inicio.getTime()) dia += "–" + x.fim.getDate();
      data.appendChild(el("span", "evento__dia", dia));
      data.appendChild(el("span", "evento__mes", fmtMes.format(x.inicio).replace(".", "")));
      li.appendChild(data);

      var corpo = el("div", "evento__corpo");
      corpo.appendChild(el("h3", "", e.titulo));

      var meta = el("p", "evento__meta");
      var quando = el("span");
      quando.appendChild(svgIcone(ICONES.relogio));
      var textoData = fmtLongo.format(x.inicio);
      if (x.fim.getTime() !== x.inicio.getTime()) textoData += " a " + fmtLongo.format(x.fim);
      if (!vazio(e.horario)) textoData += ", " + e.horario;
      quando.appendChild(document.createTextNode(textoData));
      meta.appendChild(quando);
      if (!vazio(e.local)) {
        var onde = el("span");
        onde.appendChild(svgIcone(ICONES.pin));
        onde.appendChild(document.createTextNode(e.local));
        meta.appendChild(onde);
      }
      corpo.appendChild(meta);

      if (!vazio(e.descricao)) corpo.appendChild(el("p", "", e.descricao));
      if (!vazio(e.link) && /^https?:\/\//.test(e.link)) {
        var a = el("a", "evento__link", e.link_texto || "Mais informações");
        a.href = e.link;
        a.target = "_blank";
        a.rel = "noopener";
        corpo.appendChild(a);
      }
      li.appendChild(corpo);
      lista.appendChild(li);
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
      "Você abriu o arquivo direto do computador, e assim o navegador não carrega as trilhas, os eventos e a loja. " +
      "Para ver o site completo, rode \"python3 -m http.server 8000\" na pasta do projeto e abra http://localhost:8000.");
    aviso.setAttribute("role", "alert");
    document.body.insertBefore(aviso, document.body.firstChild);
  }

  /* ---------- carga ---------- */
  Promise.all([
    carregarJSON("dados/site.json"),
    carregarJSON("dados/trilhas.json"),
    carregarJSON("dados/eventos.json"),
    carregarJSON("dados/doacoes.json"),
    carregarJSON("dados/loja.json"),
    carregarJSON("dados/transparencia.json"),
    carregarJSON("dados/galeria.json")
  ]).then(function (r) {
    var site = r[0], trilhas = r[1], eventos = r[2], doacoes = r[3], loja = r[4], transparencia = r[5], galeria = r[6];
    var tarefas = [
      function () { preencherCampos(Object.assign({}, trilhas || {}, site || {})); },
      function () { aplicarWhatsApp(site); },
      function () { renderHero(site); },
      function () { renderMarcos(site); },
      function () { renderTrilhas(trilhas); },
      function () { renderGaleria(galeria); },
      function () { renderEventos(eventos); },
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
