(function () {
  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true";
    });
  }


  function initTabs() {
    var tabGroups = document.querySelectorAll('[data-ui="tabs"]');
    tabGroups.forEach(function (group) {
      var tabs = group.querySelectorAll('[role="tab"]');
      var panels = group.querySelectorAll('[role="tabpanel"]');
      function activateTab(targetTab) {
        tabs.forEach(function (tab) {
          var selected = tab === targetTab;
          tab.setAttribute("aria-selected", selected ? "true" : "false");
          tab.setAttribute("tabindex", selected ? "0" : "-1");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.id !== targetTab.getAttribute("aria-controls");
        });
      }
      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () { activateTab(tab); });
        tab.addEventListener("keydown", function (event) {
          var targetIndex = index;
          if (event.key === "ArrowRight") targetIndex = (index + 1) % tabs.length;
          if (event.key === "ArrowLeft") targetIndex = (index - 1 + tabs.length) % tabs.length;
          if (targetIndex !== index) {
            event.preventDefault();
            tabs[targetIndex].focus();
            activateTab(tabs[targetIndex]);
          }
        });
      });
      var defaultTab = group.querySelector('[role="tab"][aria-selected="true"]') || tabs[0];
      if (defaultTab) activateTab(defaultTab);
    });
  }

  function initModal() {
    var closeButtons = document.querySelectorAll("[data-modal-close]");
    var lastFocused = null;
    function openModal(modal) {
      lastFocused = document.activeElement;
      modal.classList.remove("hidden");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("overflow-hidden");
      var focusables = getFocusableElements(modal);
      if (focusables[0]) {
        focusables[0].focus();
      } else {
        modal.setAttribute("tabindex", "-1");
        modal.focus();
      }
    }
    function closeModal(modal) {
      modal.classList.add("hidden");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("overflow-hidden");
      if (lastFocused) lastFocused.focus();
    }
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-modal-open]");
      if (!btn) return;
      var modal = document.getElementById(btn.getAttribute("data-modal-open"));
      if (modal) {
        ev.preventDefault();
        openModal(modal);
      }
    });
    closeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var modal = btn.closest('[role="dialog"]');
        if (modal) closeModal(modal);
      });
    });
    document.addEventListener("keydown", function (event) {
      var activeModal = document.querySelector('[role="dialog"]:not(.hidden)');
      if (!activeModal) return;
      if (event.key === "Escape") {
        closeModal(activeModal);
        return;
      }
      if (event.key === "Tab") {
        var focusables = getFocusableElements(activeModal);
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initDropdown() {
    var dropdowns = document.querySelectorAll('[data-ui="dropdown"]');
    dropdowns.forEach(function (root) {
      var button = root.querySelector('[data-dropdown-button]');
      var menu = root.querySelector('[role="menu"]');
      var items = root.querySelectorAll('[role="menuitem"]');
      if (!button || !menu) return;
      function setOpen(value) {
        button.setAttribute("aria-expanded", value ? "true" : "false");
        menu.hidden = !value;
        if (value && items.length) {
          items[0].focus();
        }
      }
      button.addEventListener("click", function () {
        setOpen(menu.hidden);
      });
      root.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !menu.hidden) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          button.focus();
        }
      });
      items.forEach(function (item, index) {
        item.addEventListener("keydown", function (event) {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            items[(index + 1) % items.length].focus();
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            items[(index - 1 + items.length) % items.length].focus();
          }
        });
      });
      setOpen(false);
    });
    if (dropdowns.length) {
      document.addEventListener("click", function (e) {
        if (e.target.closest('[data-ui="dropdown"]')) return;
        dropdowns.forEach(function (root) {
          var button = root.querySelector('[data-dropdown-button]');
          var menu = root.querySelector('[role="menu"]');
          if (!button || !menu || menu.hidden) return;
          button.setAttribute("aria-expanded", "false");
          menu.hidden = true;
        });
      });
    }
  }

  function initFormValidation() {
    var forms = document.querySelectorAll('[data-ui="validate"]');
    forms.forEach(function (form) {
      form.addEventListener("submit", function (event) {
        var requiredFields = form.querySelectorAll("[data-required]");
        var firstInvalid = null;
        requiredFields.forEach(function (field) {
          var value = field.value.trim();
          var errorId = field.getAttribute("aria-describedby");
          var errorEl = errorId ? document.getElementById(errorId) : null;
          var isValid = value.length > 0;
          field.setAttribute("aria-invalid", isValid ? "false" : "true");
          if (errorEl) errorEl.classList.toggle("hidden", isValid);
          if (!isValid && !firstInvalid) firstInvalid = field;
        });
        if (firstInvalid) {
          event.preventDefault();
          firstInvalid.focus();
        }
      });
    });
  }

  function initAccordion() {
    document.querySelectorAll('[data-ui="accordion"]').forEach(function (root) {
      var exclusive = root.getAttribute("data-accordion-exclusive") === "true";
      var items = root.querySelectorAll("[data-accordion-item]");
      function closeAll() {
        items.forEach(function (item) {
          var trigger = item.querySelector("[data-accordion-trigger]");
          var panel = item.querySelector("[data-accordion-panel]");
          if (trigger && panel) {
            trigger.setAttribute("aria-expanded", "false");
            panel.hidden = true;
          }
        });
      }
      items.forEach(function (item) {
        var trigger = item.querySelector("[data-accordion-trigger]");
        var panel = item.querySelector("[data-accordion-panel]");
        if (!trigger || !panel) return;
        if (!panel.id) {
          panel.id = "acc-panel-" + Math.random().toString(36).slice(2, 11);
        }
        trigger.setAttribute("aria-controls", panel.id);
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        panel.hidden = !expanded;
        trigger.addEventListener("click", function () {
          var isOpen = trigger.getAttribute("aria-expanded") === "true";
          if (exclusive) {
            closeAll();
            if (!isOpen) {
              trigger.setAttribute("aria-expanded", "true");
              panel.hidden = false;
            }
          } else {
            trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
            panel.hidden = isOpen;
          }
        });
      });
    });
  }

  function initPagination() {
    var paginations = document.querySelectorAll('[data-ui="pagination"]');
    paginations.forEach(function (pagination) {
      var pageButtons = pagination.querySelectorAll('[data-page]');
      pageButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          pageButtons.forEach(function (btn) {
            btn.removeAttribute("aria-current");
            btn.classList.remove("bg-white", "text-black", "font-bold");
          });
          button.setAttribute("aria-current", "page");
          button.classList.add("bg-white", "text-black", "font-bold");
        });
      });
    });
  }

  /** role="status" + aria-live: 짧은 피드백(토스트 + 스크린리더 동시 대응) */
  function announceStatus(message) {
    var text = message == null ? "" : String(message);
    document.querySelectorAll('[data-ui="toast-region"]').forEach(function (el) {
      el.textContent = "";
      window.requestAnimationFrame(function () {
        el.textContent = text;
      });
    });
    document.querySelectorAll('[data-ui="toast-visual"]').forEach(function (el) {
      el.textContent = text;
      el.classList.remove("hidden");
      if (el._toastTimer) window.clearTimeout(el._toastTimer);
      el._toastTimer = window.setTimeout(function () {
        el.classList.add("hidden");
      }, 2400);
    });
  }

  function initToastTriggers() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-toast-message]");
      if (!btn) return;
      announceStatus(btn.getAttribute("data-toast-message") || "");
    });
  }

  /** APG Disclosure(단일): 버튼 + 패널, 아코디언 목록과 구분 */
  function initDisclosure() {
    document.querySelectorAll('[data-ui="disclosure"]').forEach(function (root) {
      var btn = root.querySelector("[data-disclosure-button]");
      var panel = root.querySelector("[data-disclosure-panel]");
      if (!btn || !panel) return;
      if (!panel.id) {
        panel.id = "disclosure-panel-" + Math.random().toString(36).slice(2, 11);
      }
      btn.setAttribute("aria-controls", panel.id);
      if (!btn.hasAttribute("aria-expanded")) {
        btn.setAttribute("aria-expanded", "false");
      }
      panel.hidden = btn.getAttribute("aria-expanded") !== "true";
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        panel.hidden = open;
      });
    });
  }

  /** role="switch" + aria-checked (체크박스와 구분: 즉시 전환 UI) */
  function initSwitch() {
    document.querySelectorAll('[data-ui="switch"] [data-switch-button]').forEach(function (btn) {
      if (btn.getAttribute("role") !== "switch") {
        btn.setAttribute("role", "switch");
      }
      if (!btn.hasAttribute("aria-checked")) {
        btn.setAttribute("aria-checked", "false");
      }
      function applyVisual() {
        var on = btn.getAttribute("aria-checked") === "true";
        btn.classList.toggle("bg-indigo-600", on);
        btn.classList.toggle("bg-slate-300", !on);
        var knob = btn.querySelector("[data-switch-knob]");
        if (knob) knob.classList.toggle("translate-x-5", on);
      }
      applyVisual();
      btn.addEventListener("click", function () {
        var on = btn.getAttribute("aria-checked") === "true";
        btn.setAttribute("aria-checked", on ? "false" : "true");
        applyVisual();
      });
    });
  }

  function initCopyAnnounce() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-copy-from]");
      if (!btn) return;
      var sel = btn.getAttribute("data-copy-from");
      if (!sel) return;
      var el = document.querySelector(sel);
      if (!el) return;
      var text = (el.textContent || el.value || "").trim();
      if (!text) {
        announceStatus("복사할 내용이 없습니다.");
        return;
      }
      function fallbackCopy() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("aria-hidden", "true");
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (err) {
          ok = false;
        }
        document.body.removeChild(ta);
        return ok;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          announceStatus("클립보드에 복사했습니다.");
        }, function () {
          var copied = fallbackCopy();
          announceStatus(copied ? "클립보드에 복사했습니다." : "복사에 실패했습니다. HTTPS 또는 브라우저 권한을 확인하세요.");
        });
      } else {
        var copied = fallbackCopy();
        announceStatus(copied ? "클립보드에 복사했습니다." : "복사에 실패했습니다. HTTPS 또는 브라우저 권한을 확인하세요.");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTabs();
    initModal();
    initDropdown();
    initAccordion();
    initFormValidation();
    initPagination();
    initToastTriggers();
    initDisclosure();
    initSwitch();
    initCopyAnnounce();
  });

  window.UIGuide = { announceStatus: announceStatus };
})();
