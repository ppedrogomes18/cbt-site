/*
 * Cerrado Bike Trilhas: movimento no estilo do template "Alto Coffee".
 * As texturas de nuvem e a linha do tempo da descida foram adaptadas do template de
 * Kedhareswer Naidu (licença MIT). A "trilha-altímetro" é própria do CBT.
 *
 * Só roda com GSAP + ScrollTrigger carregados e sem "reduzir movimento".
 * Sem isso, a página fica no estado final (css/alto.css), parada e completa.
 */
(function () {
  "use strict";

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!gsap || !ScrollTrigger || reduz) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("alto-anima");

  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- números no formato brasileiro: 1180 -> "1.180" ---------- */
  function milhar(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  /* As nuvens e o grão eram pintados em canvas pelo template (MIT). Como as sementes são fixas,
     o resultado é sempre igual: ficam pré-renderizados em img/nuvens-*.webp e img/grao.png. */

  /* ---------- títulos letra a letra (mantém <em> e o texto para leitores de tela) ---------- */
  function separarLetras(el) {
    if (!el || el.dataset.letras) return [];
    el.dataset.letras = "1";
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    var letras = [];
    (function andar(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          var frag = document.createDocumentFragment();
          filho.textContent.split(/(\s+)/).forEach(function (pedaco) {
            if (!pedaco) return;
            if (/^\s+$/.test(pedaco)) { frag.appendChild(document.createTextNode(" ")); return; }
            var palavra = document.createElement("span");
            palavra.className = "a-palavra";
            palavra.setAttribute("aria-hidden", "true");
            Array.from(pedaco).forEach(function (ch) {
              var s = document.createElement("span");
              s.className = "a-letra";
              s.textContent = ch;
              palavra.appendChild(s);
              letras.push(s);
            });
            frag.appendChild(palavra);
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1 && !filho.classList.contains("a-palavra")) {
          andar(filho);
        }
      });
    })(el);
    return letras;
  }

  /* ---------- cabeçalho: escurece depois da descida ---------- */
  var topo = q("#topo");
  var hero = q(".hero");
  if (topo && hero) {
    ScrollTrigger.create({
      trigger: hero, start: "bottom top+=80",
      onEnter: function () { topo.classList.add("topo--solido"); },
      onLeaveBack: function () { topo.classList.remove("topo--solido"); }
    });
  }

  /* ---------- hero: a descida com a trilha-altímetro ---------- */
  var linha = q(".hud__linha");
  var bike = q(".hud__bike");
  var altEls = qa("[data-alt]");
  var alt = { topo: 1180, trilha: 980 };
  var comp = linha ? linha.getTotalLength() : 0;

  function escreverAltitude(p) {
    var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    var v = milhar(alt.topo - (alt.topo - alt.trilha) * e);
    for (var i = 0; i < altEls.length; i++) altEls[i].textContent = v;
    if (linha && comp) {
      linha.style.strokeDashoffset = (comp * (1 - e)).toFixed(1);
      var pt = linha.getPointAtLength(comp * e);
      bike.setAttribute("cx", pt.x.toFixed(1));
      bike.setAttribute("cy", pt.y.toFixed(1));
    }
  }
  function aplicarAltitudes() {
    qa("[data-alt-topo]").forEach(function (n) { n.textContent = milhar(alt.topo); });
    qa("[data-alt-fim]").forEach(function (n) { n.textContent = milhar(alt.trilha); });
  }
  if (linha) linha.style.strokeDasharray = comp.toFixed(1);
  aplicarAltitudes();

  // As altitudes ficam em dados/site.json, junto com o resto do conteúdo editável.
  fetch("dados/site.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var h = d && d.hero;
      if (h && isFinite(h.altitude_topo) && isFinite(h.altitude_trilha)) {
        alt.topo = Number(h.altitude_topo);
        alt.trilha = Number(h.altitude_trilha);
        aplicarAltitudes();
        if (tl) escreverAltitude(Math.min(1, Math.max(0, (tl.time() - 0.6) / 5.4)));
      }
    })
    .catch(function () {});

  var tl = null;
  if (hero) {
    var letrasTitulo = [];
    qa(".hero__linha").forEach(function (l) { letrasTitulo = letrasTitulo.concat(separarLetras(l)); });
    gsap.from(letrasTitulo, { yPercent: 110, opacity: 0, duration: 1.1, ease: "power4.out", stagger: 0.035, delay: 0.15 });
    gsap.from(".hero__chapadas", { yPercent: 6, scale: 1.04, duration: 1.8, ease: "power3.out" });
    gsap.from(".hud", { opacity: 0, x: 20, duration: 1, delay: 0.8, ease: "power3.out" });

    var cena = qa(".hero__ceu, .hero__sol, .hero__chapadas");
    tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 0.7 },
      onUpdate: function () { escreverAltitude(Math.min(1, Math.max(0, (tl.time() - 0.6) / 5.4))); }
    });
    tl.to(".hero__titulo", { yPercent: -60, opacity: 0, duration: 2.2, ease: "power1.in" }, 0.6)
      .to(".hero__dica", { opacity: 0, duration: 0.6 }, 0)
      .fromTo(".hero__nuvem--fundo", { yPercent: 6 }, { yPercent: -60, duration: 5.5 }, 0)
      .fromTo(".hero__nuvem--meio", { yPercent: 28 }, { yPercent: -70, duration: 5.5 }, 0)
      .fromTo(".hero__nuvem--frente", { yPercent: 62, scale: 1 }, { yPercent: -40, scale: 1.6, duration: 5.5 }, 0)
      .to(".hero__chapadas", { yPercent: -10, scale: 1.25, duration: 5.5 }, 0)
      .to(".hero__sol", { yPercent: -60, duration: 5.5 }, 0)
      .to(".hero__veu", { opacity: 1, duration: 1.6, ease: "power1.in" }, 2.4)
      .fromTo(".hero__altitude", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, 3.4)
      .set(cena, { opacity: 0 }, 4.6)
      .set(".hero__nuvem", { opacity: 0 }, 4.6)
      .set(".hero__trilha", { opacity: 1 }, 4.6)
      .to(".hero__altitude", { opacity: 0, y: -50, duration: 1, ease: "power2.in" }, 5.6)
      .fromTo(".hero__trilha", { yPercent: 55, scale: 1.25 }, { yPercent: 0, scale: 1, duration: 2.8, ease: "power2.out" }, 5.2)
      .to(".hero__veu", { opacity: 0, duration: 1.8, ease: "power1.out" }, 5.4)
      .fromTo(".hero__conteudo", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, 7.2)
      .to(".hud", { color: "#F4EDE0", duration: 0.6 }, 5.4)
      .to({}, { duration: 1.6 }, 8.2);
    escreverAltitude(0);
  }

  /* ---------- história: o ano cresce com o disco atrás ---------- */
  var ano = q(".ano-destaque");
  if (ano) {
    gsap.fromTo(".ano-destaque__disco", { scale: 0 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ano, start: "top 85%", end: "center 55%", scrub: 0.6 } });
    gsap.from(separarLetras(q(".ano-destaque__num")), { yPercent: 105, duration: 1, ease: "power4.out", stagger: 0.05, scrollTrigger: { trigger: ano, start: "top 75%" } });
  }

  /* ---------- títulos das seções e textos que sobem ---------- */
  qa(".secao h2").forEach(function (h) {
    var letras = separarLetras(h);
    if (!letras.length) return;
    gsap.from(letras, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.022, scrollTrigger: { trigger: h, start: "top 85%" } });
  });
  // títulos finos (Regras, Loja): o espaçamento entre letras fecha durante a rolagem, como no template
  qa("#regras h2, #loja h2").forEach(function (h) {
    gsap.fromTo(h, { letterSpacing: "0.12em" }, { letterSpacing: "0em", ease: "none", scrollTrigger: { trigger: h, start: "top bottom", end: "bottom 40%", scrub: 0.8 } });
  });
  qa(".secao__lead, .historia__texto p, .historia__foto, .linha-tempo, .chegar__texto ul, .chegar__mapa, .info-acesso, .voluntarios__texto p, .participar, .doar__destaque, .pix, .insta").forEach(function (el) {
    gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });

  /* ---------- regras: cards que flutuam em velocidades diferentes ---------- */
  var mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", function () {
    qa(".regra").forEach(function (card, i) {
      var vel = [0.6, 1.3, 0.9, 1.5, 0.7][i % 5];
      gsap.fromTo(card, { y: 70 * vel, rotate: i % 2 ? 4 : -4 }, { y: -70 * vel, rotate: i % 2 ? -2 : 2, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });
  });

  /* ---------- as seções preenchidas pelo script.js mudam a altura da página ---------- */
  var atualizar = (function () {
    var t = 0;
    return function () { clearTimeout(t); t = setTimeout(function () { ScrollTrigger.refresh(); }, 150); };
  })();
  if ("ResizeObserver" in window) new ResizeObserver(atualizar).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(atualizar);
  window.addEventListener("load", atualizar);
})();
