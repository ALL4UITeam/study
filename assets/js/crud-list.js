/**
 * 게시판 목록 테이블: PostUI(신규 N + 말줄임) + 검색/초기화
 */
(function () {
  function categorySpan(post) {
    var cat = post.category || "";
    var cls =
      cat === "정책자료"
        ? "bg-cyan-500/20 text-cyan-700"
        : cat === "보도자료"
          ? "bg-indigo-500/20 text-indigo-700"
          : cat === "공지사항"
            ? "bg-amber-500/20 text-amber-700"
            : "bg-slate-200 text-slate-700";
    return (
      '<span class="rounded px-2 py-1 text-xs font-semibold ' +
      cls +
      '">' +
      PostUI.escapeHtml(cat) +
      "</span>"
    );
  }

  function rowHtml(post, displayNum) {
    var id = post.id;
    return (
      "<tr>" +
      '<td class="border border-slate-200 p-3 whitespace-nowrap">' +
      displayNum +
      "</td>" +
      '<td class="border border-slate-200 p-3 align-middle min-w-0">' +
      PostUI.titleRowInner(post, "./crud-detail.html?id=" + encodeURIComponent(id)) +
      "</td>" +
      '<td class="border border-slate-200 p-3">' +
      categorySpan(post) +
      "</td>" +
      '<td class="border border-slate-200 p-3">' +
      PostUI.escapeHtml(post.department) +
      "</td>" +
      '<td class="border border-slate-200 p-3 whitespace-nowrap">' +
      PostUI.escapeHtml(post.publishedDate) +
      "</td>" +
      '<td class="border border-slate-200 p-3 whitespace-nowrap">' +
      '<a href="./crud-detail.html?id=' +
      encodeURIComponent(id) +
      '" class="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs hover:bg-slate-100">상세</a>' +
      ' <a href="./crud-form.html" class="ml-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs hover:bg-slate-100">수정</a>' +
      ' <button type="button" data-modal-open="deleteModal" class="ml-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs text-rose-700 hover:bg-rose-100">삭제</button>' +
      "</td>" +
      "</tr>"
    );
  }

  function fillTable(posts) {
    var tbody = document.querySelector("table tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    if (!posts.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="border border-slate-200 p-6 text-center text-slate-500" role="status">게시글이 없습니다.</td></tr>';
      return;
    }
    posts.forEach(function (post, index) {
      var num = posts.length - index;
      tbody.insertAdjacentHTML("beforeend", rowHtml(post, num));
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    (async function init() {
      var posts = await DataLoader.loadPosts();
      fillTable(posts);

      var form = document.querySelector('form[data-ui="validate"]');
      if (form) {
        form.addEventListener("submit", async function (e) {
          e.preventDefault();
          var keyword = document.getElementById("keyword")
            ? document.getElementById("keyword").value
            : "";
          var status = document.getElementById("status")
            ? document.getElementById("status").value
            : "전체";
          var results = await DataLoader.searchPosts(keyword, status);
          fillTable(results);
        });

        var resetBtn = form.querySelector('button[type="button"]');
        if (resetBtn) {
          resetBtn.addEventListener("click", async function () {
            form.reset();
            fillTable(await DataLoader.loadPosts());
          });
        }
      }
    })();
  });
})();
