/**
 * JSON 기반 슬라이더 2종
 * 1) hero: 페이드형 히어로 캐러셀 (이전/다음, 키보드, 라이브 리전)
 * 2) cards: 가로 스크롤 스냅 카드 (이전/다음으로 스크롤 이동)
 */
(function () {
  var THEME_CLASS = {
    indigo: "from-indigo-600 to-violet-600",
    sky: "from-sky-500 to-cyan-600",
    violet: "from-violet-600 to-fuchsia-600"
  };

  function mountHero(root, slides) {
    if (!root || !slides || !slides.length) return;

    var index = 0;
    var total = slides.length;

    root.className =
      "relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-md";
    root.setAttribute("role", "region");
    root.setAttribute("aria-roledescription", "캐러셀");
    root.setAttribute("aria-label", "히어로 슬라이드");
    root.setAttribute("tabindex", "0");

    var track = document.createElement("div");
    track.className = "relative min-h-[220px] md:min-h-[260px]";

    var live = document.createElement("div");
    live.className = "sr-only";
    live.id = "hero-slide-live";
    live.setAttribute("aria-live", "polite");

    function slideEl(s) {
      var grad = THEME_CLASS[s.theme] || THEME_CLASS.indigo;
      var wrap = document.createElement("div");
      wrap.setAttribute("role", "group");
      wrap.setAttribute("aria-roledescription", "슬라이드");
      wrap.className =
        "absolute inset-0 transition-opacity duration-300 text-white";

      var body =
        '<h3 class="text-2xl font-black md:text-3xl">' +
        escapeHtml(s.title) +
        "</h3>" +
        '<p class="mt-2 max-w-2xl text-sm text-white/90">' +
        escapeHtml(s.subtitle) +
        "</p>" +
        (s.ctaLabel && s.ctaHref
          ? '<a href="' +
            escapeAttr(s.ctaHref) +
            '" class="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-100">' +
            '<span class="material-symbols-outlined text-lg text-indigo-600" aria-hidden="true">arrow_forward</span>' +
            escapeHtml(s.ctaLabel) +
            "</a>"
          : "");

      if (s.imageUrl) {
        wrap.innerHTML =
          '<div class="absolute inset-0 bg-cover bg-center" style="background-image:url(\'' +
          escapeAttr(s.imageUrl) +
          '\')" aria-hidden="true"></div>' +
          '<div class="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-indigo-950/70 to-violet-900/55" aria-hidden="true"></div>' +
          '<div class="relative z-10 flex min-h-[220px] flex-col justify-center px-8 py-10 md:min-h-[260px]">' +
          body +
          "</div>";
      } else {
        wrap.className +=
          " flex flex-col justify-center bg-gradient-to-br px-8 py-10 " + grad;
        wrap.innerHTML = body;
      }
      return wrap;
    }

    var layers = slides.map(function (s) {
      var el = slideEl(s);
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
      el.setAttribute("aria-hidden", "true");
      track.appendChild(el);
      return el;
    });

    function show(i) {
      index = (i + total) % total;
      layers.forEach(function (el, j) {
        var on = j === index;
        el.style.opacity = on ? "1" : "0";
        el.style.pointerEvents = on ? "auto" : "none";
        el.setAttribute("aria-hidden", on ? "false" : "true");
      });
      live.textContent = slides[index].title;
    }

    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className =
      "absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/40 bg-black/30 px-3 py-2 text-sm text-white backdrop-blur hover:bg-black/50";
    prevBtn.setAttribute("aria-label", "이전 슬라이드");
    prevBtn.innerHTML =
      '<span class="material-symbols-outlined text-2xl leading-none" aria-hidden="true">chevron_left</span>';

    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className =
      "absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/40 bg-black/30 px-3 py-2 text-sm text-white backdrop-blur hover:bg-black/50";
    nextBtn.setAttribute("aria-label", "다음 슬라이드");
    nextBtn.innerHTML =
      '<span class="material-symbols-outlined text-2xl leading-none" aria-hidden="true">chevron_right</span>';

    var dots = document.createElement("div");
    dots.className = "absolute bottom-4 left-0 right-0 flex justify-center gap-2";
    slides.forEach(function (_, j) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "h-2 w-2 rounded-full bg-white/40 transition-colors";
      d.setAttribute("aria-label", "슬라이드 " + (j + 1));
      d.addEventListener("click", function () {
        show(j);
        updateDots();
      });
      dots.appendChild(d);
    });

    function updateDots() {
      var buttons = dots.querySelectorAll("button");
      buttons.forEach(function (b, j) {
        b.setAttribute("aria-current", j === index ? "true" : "false");
        b.classList.toggle("bg-white", j === index);
        b.classList.toggle("bg-white/40", j !== index);
      });
    }

    prevBtn.addEventListener("click", function () {
      show(index - 1);
      updateDots();
    });
    nextBtn.addEventListener("click", function () {
      show(index + 1);
      updateDots();
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(index - 1);
        updateDots();
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        show(index + 1);
        updateDots();
      }
    });

    root.appendChild(track);
    root.appendChild(prevBtn);
    root.appendChild(nextBtn);
    root.appendChild(dots);
    root.appendChild(live);

    show(0);
    updateDots();
  }

  function mountCardStrip(root, cards) {
    if (!root || !cards || !cards.length) return;

    root.className = "relative";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "카드 슬라이더");

    var wrap = document.createElement("div");
    wrap.className = "relative";

    var sc = document.createElement("div");
    sc.className =
      "flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
    sc.setAttribute("tabindex", "0");
    sc.setAttribute("aria-roledescription", "가로 스크롤 카드 목록");

    cards.forEach(function (c) {
      var card = document.createElement("article");
      card.className =
        "w-[min(100%,280px)] flex-shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm";
      var thumb = c.imageUrl
        ? '<div class="relative h-36 w-full overflow-hidden bg-slate-100">' +
          '<img src="' +
          escapeAttr(c.imageUrl) +
          '" alt="" class="h-full w-full object-cover transition duration-300 hover:scale-105" loading="lazy" width="400" height="144" />' +
          "</div>"
        : "";
      card.innerHTML =
        thumb +
        '<div class="p-4">' +
        '<p class="text-xs font-semibold text-indigo-600">' +
        escapeHtml(c.badge) +
        "</p>" +
        '<h3 class="mt-2 font-bold text-slate-900">' +
        escapeHtml(c.title) +
        "</h3>" +
        '<p class="mt-2 text-sm text-slate-600">' +
        escapeHtml(c.summary) +
        "</p>" +
        "</div>";
      sc.appendChild(card);
    });

    var prev = document.createElement("button");
    prev.type = "button";
    prev.className =
      "absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-slate-300 bg-white px-3 py-2 text-sm shadow hover:bg-slate-50";
    prev.setAttribute("aria-label", "이전 카드");
    prev.innerHTML =
      '<span class="material-symbols-outlined text-xl text-slate-700" aria-hidden="true">chevron_left</span>';

    var next = document.createElement("button");
    next.type = "button";
    next.className =
      "absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-slate-300 bg-white px-3 py-2 text-sm shadow hover:bg-slate-50";
    next.setAttribute("aria-label", "다음 카드");
    next.innerHTML =
      '<span class="material-symbols-outlined text-xl text-slate-700" aria-hidden="true">chevron_right</span>';

    function step(dir) {
      var amount = sc.clientWidth * 0.85;
      sc.scrollBy({ left: dir * amount, behavior: "smooth" });
    }

    prev.addEventListener("click", function () {
      step(-1);
    });
    next.addEventListener("click", function () {
      step(1);
    });

    wrap.appendChild(sc);
    wrap.appendChild(prev);
    wrap.appendChild(next);
    root.appendChild(wrap);
  }

  function escapeHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, "&#39;");
  }

  async function init() {
    var heroRoot = document.getElementById("slider-hero-root");
    var cardRoot = document.getElementById("slider-cards-root");
    if (!heroRoot && !cardRoot) return;

    try {
      var res = await fetch("./data/sliders.json");
      if (!res.ok) throw new Error("sliders.json");
      var data = await res.json();
      if (heroRoot) mountHero(heroRoot, data.heroSlides || []);
      if (cardRoot) mountCardStrip(cardRoot, data.cardSlides || []);
    } catch (e) {
      console.warn("[sliders]", e);
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  window.Sliders = { mountHero: mountHero, mountCardStrip: mountCardStrip };
})();
