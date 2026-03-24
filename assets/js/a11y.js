(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var skipLink = document.querySelector('[data-ui="skip-link"]');
    if (!skipLink) return;
    skipLink.addEventListener("click", function () {
      var id = skipLink.getAttribute("href").replace("#", "");
      var target = document.getElementById(id);
      if (target) target.focus();
    });
  });
})();
