/**
 * 게시판 제목 셀: 신규(N) 배지 + 말줄임(title 전체는 tooltip)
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

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, "&#39;");
  }

  function parseDate(s) {
    if (!s) return null;
    var d = new Date(String(s).replace(/-/g, "/"));
    return isNaN(d.getTime()) ? null : d;
  }

  function isNewPost(post) {
    if (!post) return false;
    if (post.isNew === true) return true;
    var d = parseDate(post.publishedDate);
    if (!d) return false;
    var now = new Date();
    var days = (now.getTime() - d.getTime()) / (86400000);
    return days >= 0 && days <= 7;
  }

  function newBadgeHtml() {
    return (
      '<span class="inline-flex shrink-0 items-center justify-center rounded-md bg-rose-500 px-1.5 py-0.5 text-[11px] font-black leading-none text-white shadow-sm ring-1 ring-rose-600/30" title="신규">' +
      '<span class="sr-only">신규 게시글</span>' +
      '<span aria-hidden="true">N</span>' +
      "</span>"
    );
  }

  /** 목록/탭용: 제목 한 줄 + 배지 */
  function titleRowInner(post, detailHref) {
    var href = escapeAttr(detailHref);
    var text = escapeHtml(post.title);
    var tip = escapeAttr(post.title);
    var badge = isNewPost(post) ? newBadgeHtml() : "";
    return (
      '<div class="flex min-w-0 w-full items-center gap-2">' +
      badge +
      '<a href="' +
      href +
      '" class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-medium text-slate-900 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 rounded-sm" title="' +
      tip +
      '">' +
      text +
      "</a></div>"
    );
  }

  window.PostUI = {
    escapeHtml: escapeHtml,
    escapeAttr: escapeAttr,
    isNewPost: isNewPost,
    newBadgeHtml: newBadgeHtml,
    titleRowInner: titleRowInner
  };
})();
