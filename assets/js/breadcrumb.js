/**
 * 브레드크럼: JSON으로 렌더 또는 Breadcrumb.render(container, items) 직접 호출
 * items: [{ label, href? }] — 마지막 항목은 보통 href 없음(현재 페이지)
 */
(function () {
  function render(container, items) {
    if (!container || !items || !items.length) return;

    var nav = document.createElement("nav");
    nav.setAttribute("aria-label", "현재 위치");
    nav.className = "mb-4";

    var ol = document.createElement("ol");
    ol.className = "flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600";

    items.forEach(function (item, index) {
      var li = document.createElement("li");
      li.className = "flex items-center gap-2";

      if (index > 0) {
        var sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.className = "text-slate-400";
        sep.textContent = "/";
        li.appendChild(sep);
      }

      var isLast = index === items.length - 1;
      if (item.href && !isLast) {
        var a = document.createElement("a");
        a.href = item.href;
        a.className = "hover:text-indigo-600 hover:underline";
        a.textContent = item.label;
        li.appendChild(a);
      } else {
        var cur = document.createElement("span");
        cur.textContent = item.label;
        if (isLast) {
          cur.className = "font-semibold text-slate-900";
          cur.setAttribute("aria-current", "page");
        }
        li.appendChild(cur);
      }

      ol.appendChild(li);
    });

    nav.appendChild(ol);
    container.appendChild(nav);
  }

  async function initFromAttribute(el) {
    var src = el.getAttribute("data-breadcrumb-json");
    if (!src) return;
    try {
      var res = await fetch(src);
      if (!res.ok) throw new Error("breadcrumb fetch failed");
      var data = await res.json();
      render(el, data.items || []);
    } catch (e) {
      console.warn("[breadcrumb]", e);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-breadcrumb-json]").forEach(initFromAttribute);
  });

  window.Breadcrumb = { render: render };
})();
