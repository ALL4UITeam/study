/**
 * 공통 Header / Footer 주입 (정적 HTML용)
 * 각 페이지 <body data-nav="home|board|gallery|components|faq|a11y-dont|signup|form|detail"> 로 현재 메뉴 강조
 *
 * 개발자 인수인계용 정적 조각(복사본): html/partials/header.html · footer.html
 * (README: html/partials/README.md)
 */
(function () {
  var NAV = [
    { id: "home", label: "홈", href: "./index.html", icon: "home" },
    { id: "board", label: "게시판", href: "./crud-list.html", icon: "article" },
    { id: "gallery", label: "갤러리", href: "./gallery.html", icon: "photo_library" },
    { id: "components", label: "컴포넌트", href: "./components.html", icon: "widgets" },
    { id: "faq", label: "FAQ", href: "./faq.html", icon: "quiz" },
    { id: "a11y-dont", label: "접근성 반례", href: "./a11y-dont.html", icon: "rule" },
    { id: "signup", label: "로그인·가입", href: "./login.html", icon: "login" }
  ];

  function navClass(activeId, itemId) {
    var base =
      "rounded-lg border px-3 py-2 text-sm transition whitespace-nowrap";
    if (itemId === activeId) {
      return (
        base +
        " border-indigo-300 bg-indigo-50 font-semibold text-indigo-900"
      );
    }
    return base + " border-slate-300 bg-white hover:bg-slate-100 text-slate-800";
  }

  function renderHeader(activeId) {
    var links = NAV.map(function (n) {
      var ic = n.icon || "circle";
      return (
        '<a href="' +
        n.href +
        '" class="' +
        navClass(activeId, n.id) +
        ' inline-flex items-center gap-1.5">' +
        '<span class="material-symbols-outlined icon-sm opacity-90" aria-hidden="true">' +
        ic +
        "</span>" +
        "<span>" +
        n.label +
        "</span></a>"
      );
    }).join("");

    return (
      '<header class="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md shadow-sm">' +
      '<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3">' +
      '<div class="flex items-center gap-3">' +
      '<a href="./index.html" class="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900 hover:text-indigo-600">' +
      '<span class="material-symbols-outlined icon-lg rounded-lg bg-indigo-600 p-1.5 text-white" aria-hidden="true">dashboard</span>' +
      '<span>UI Guide <span class="text-indigo-600">Portal</span></span>' +
      "</a>" +
      '<span class="hidden text-xs text-slate-500 sm:inline">실무형 퍼블·접근성 실습</span>' +
      "</div>" +
      '<nav class="flex flex-wrap items-center gap-2" aria-label="주요 메뉴">' +
      links +
      "</nav>" +
      "</div>" +
      "</header>"
    );
  }

  function renderFooter() {
    return (
      '<footer class="mt-auto border-t border-slate-200 bg-white">' +
      '<div class="mx-auto max-w-7xl px-6 py-8">' +
      '<div class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">' +
      '<div>' +
      '<p class="font-bold text-slate-900">UI Guide Portal</p>' +
      '<p class="mt-1 max-w-md text-sm text-slate-600">개발자·퍼블리셔 협업, UI 가이드, 게시판/CRUD, 접근성 패턴을 한 프로젝트에서 실습합니다.</p>' +
      "</div>" +
      '<div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">' +
      '<a href="./crud-list.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">article</span>게시판</a>' +
      '<a href="./gallery.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">photo_library</span>갤러리</a>' +
      '<a href="./components.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">widgets</span>컴포넌트</a>' +
      '<a href="./faq.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">quiz</span>FAQ</a>' +
      '<a href="./a11y-dont.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">rule</span>접근성 반례</a>' +
      '<a href="./login.html" class="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600"><span class="material-symbols-outlined icon-sm" aria-hidden="true">login</span>로그인·가입</a>' +
      "</div>" +
      "</div>" +
      '<p class="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-500">© 2026 UI Guide Workshop · 교육/실습용 데모</p>' +
      "</div>" +
      "</footer>"
    );
  }

  function init() {
    var headerEl = document.getElementById("site-header");
    var footerEl = document.getElementById("site-footer");
    var active = document.body.getAttribute("data-nav") || "";

    if (headerEl) {
      headerEl.innerHTML = renderHeader(active);
    }
    if (footerEl) {
      footerEl.innerHTML = renderFooter();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
