/**
 * 메인(index) 전용: posts.json → 최신글 리스트 + 탭 패널
 */
(function () {
  function escapeHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function loadPosts() {
    try {
      var res = await fetch("./data/posts.json");
      if (!res.ok) return [];
      var data = await res.json();
      return data.posts || [];
    } catch (e) {
      console.warn("[home-main]", e);
      return [];
    }
  }

  function renderPostRows(posts, max) {
    var slice = posts.slice(0, max || 6);
    return slice
      .map(function (p) {
        var href = "./crud-detail.html?id=" + encodeURIComponent(p.id);
        var titleBlock =
          typeof PostUI !== "undefined"
            ? PostUI.titleRowInner(p, href)
            : '<a href="' +
              href +
              '" class="min-w-0 flex-1 truncate font-medium text-slate-900 hover:text-indigo-600" title="' +
              escapeHtml(p.title).replace(/"/g, "&quot;") +
              '">' +
              escapeHtml(p.title) +
              "</a>";
        return (
          '<li class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3 last:border-0">' +
          '<div class="flex min-w-0 flex-1 items-start gap-3">' +
          '<span class="material-symbols-outlined mt-0.5 shrink-0 text-slate-400 icon-sm" aria-hidden="true">sticky_note_2</span>' +
          '<div class="min-w-0 flex-1">' +
          titleBlock +
          '<p class="mt-1 text-xs text-slate-500">' +
          escapeHtml(p.category) +
          " · " +
          escapeHtml(p.department) +
          " · " +
          escapeHtml(p.publishedDate) +
          "</p>" +
          "</div></div>" +
          '<a href="' +
          href +
          '" class="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs hover:bg-slate-50"><span class="material-symbols-outlined text-sm" aria-hidden="true">visibility</span>보기</a>' +
          "</li>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var list = document.getElementById("home-latest-list");
    var tabList = document.getElementById("home-tab-latest-list");
    if (!list && !tabList) return;

    var posts = await loadPosts();
    var html = renderPostRows(posts, 8);

    if (list) {
      if (!html) {
        list.innerHTML =
          '<li class="py-6 text-center text-sm text-slate-500">JSON을 불러올 수 없습니다. Live Server로 열거나 <code class="rounded bg-slate-100 px-1">data/posts.json</code> 경로를 확인하세요.</li>';
      } else {
        list.innerHTML = html;
      }
    }
    if (tabList) {
      tabList.innerHTML = html
        ? html
        : '<li class="py-4 text-sm text-slate-500">데이터 없음</li>';
    }
  });
})();
