/**
 * gallery.json → 상세 페이지 (#gallery-hero, #gallery-title, …)
 */
(function () {
  function escapeHtml(s) {
    if (s == null || s === "") return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBody(text) {
    if (!text) return "";
    return text.split("\n\n").map(function (p) {
      return "<p>" + escapeHtml(p).replace(/\n/g, "<br/>") + "</p>";
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    var root = document.getElementById("gallery-detail-root");
    if (!root) return;

    try {
      var res = await fetch("./data/gallery.json");
      if (!res.ok) throw new Error("gallery.json");
      var data = await res.json();
      var items = data.items || [];
      var item = items.find(function (x) {
        return String(x.id) === String(id);
      });

      if (!item) {
        root.innerHTML =
          '<div class="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center" role="alert">' +
          '<p class="font-semibold text-amber-900">갤러리 항목을 찾을 수 없습니다.</p>' +
          '<p class="mt-2 text-sm text-amber-800"><code class="rounded bg-white px-1">?id=</code> 값을 확인하거나 목록으로 돌아가 주세요.</p>' +
          '<a href="./gallery.html" class="mt-4 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">' +
          '<span class="material-symbols-outlined text-base" aria-hidden="true">arrow_back</span>갤러리 목록</a></div>';
        return;
      }

      document.title = item.title + " — 갤러리 상세";

      var img = document.getElementById("gallery-hero-img");
      if (img) {
        img.src = item.imageUrl || "";
        var altText = item.imageAlt || item.title + " 대표 이미지";
        img.alt = altText;
      }
      var figcap = document.getElementById("gallery-figcap");
      if (figcap) {
        figcap.textContent = (item.title || "") + " 대표 이미지";
      }

      var t = document.getElementById("gallery-title");
      if (t) t.textContent = item.title;

      var meta = document.getElementById("gallery-meta");
      if (meta) {
        meta.textContent =
          [item.category, item.department, item.publishedDate]
            .filter(Boolean)
            .join(" · ");
      }

      var sum = document.getElementById("gallery-summary");
      if (sum) sum.textContent = item.summary || "";

      var body = document.getElementById("gallery-body");
      if (body) body.innerHTML = formatBody(item.body || "");

      var prevNext = document.getElementById("gallery-prev-next");
      if (prevNext && items.length) {
        var idx = items.findIndex(function (x) {
          return String(x.id) === String(id);
        });
        var prev = idx > 0 ? items[idx - 1] : null;
        var next = idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null;
        var html = '<ul class="divide-y divide-slate-200 text-sm">';
        if (prev) {
          html +=
            '<li class="flex items-center justify-between gap-3 py-3">' +
            '<span class="shrink-0 text-slate-500">이전</span>' +
            '<a href="./gallery-detail.html?id=' +
            encodeURIComponent(prev.id) +
            '" class="min-w-0 flex-1 truncate text-right font-medium text-indigo-700 hover:underline">' +
            escapeHtml(prev.title) +
            "</a></li>";
        }
        if (next) {
          html +=
            '<li class="flex items-center justify-between gap-3 py-3">' +
            '<span class="shrink-0 text-slate-500">다음</span>' +
            '<a href="./gallery-detail.html?id=' +
            encodeURIComponent(next.id) +
            '" class="min-w-0 flex-1 truncate text-right font-medium text-indigo-700 hover:underline">' +
            escapeHtml(next.title) +
            "</a></li>";
        }
        html += "</ul>";
        if (!prev && !next) {
          html = '<p class="text-sm text-slate-500">인접 글이 없습니다.</p>';
        }
        prevNext.innerHTML = html;
      }
    } catch (e) {
      console.warn("[gallery-detail]", e);
      root.innerHTML =
        '<p class="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">데이터를 불러오지 못했습니다. Live Server로 열었는지 확인하세요.</p>';
    }
  });
})();
