(function () {
  var configEl = document.getElementById("majhago-mail-config");
  var mailConfig = configEl ? JSON.parse(configEl.textContent) : null;

  function emailDomainForHost(hostname) {
    if (!mailConfig) return "";
    var host = String(hostname || "").toLowerCase();
    return (mailConfig.emailDomainByHost && mailConfig.emailDomainByHost[host]) || mailConfig.emailDomainDefault;
  }

  function applyMailboxDomain() {
    if (!mailConfig) return;
    var domain = emailDomainForHost(window.location.hostname);
    document.querySelectorAll("[data-mailbox]").forEach(function (el) {
      var local = el.getAttribute("data-mailbox");
      if (!local) return;
      var address = local + "@" + domain;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + address);
      if (el.textContent.indexOf("@") !== -1) el.textContent = address;
    });
    var form = document.querySelector("[data-quote-form]");
    if (form) {
      var dispatch = (mailConfig.mailboxes || []).find(function (box) {
        return box.id === "dispatch";
      });
      if (dispatch) form.setAttribute("data-dispatch-email", dispatch.local + "@" + domain);
    }
    document.querySelectorAll("[data-site-domain]").forEach(function (el) {
      el.textContent = domain;
    });
  }

  applyMailboxDomain();

  var toggle = document.querySelector("[data-menu-toggle]");
  var panel = document.querySelector("[data-menu-panel]");
  if (toggle && panel) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close menu" : "Open menu";
      panel.hidden = !open;
      document.body.classList.toggle("menu-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  var shareBtn = document.querySelector("[data-share-home]");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var url = window.location.origin + "/";
      if (navigator.share) {
        navigator.share({ url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
    });
  }

  var form = document.querySelector("[data-quote-form]");
  if (!form) return;

  var result = document.querySelector("[data-quote-result]");
  var summaryEl = document.querySelector("[data-quote-summary]");
  var mailtoEl = document.querySelector("[data-quote-mailto]");
  var subjectBase = form.getAttribute("data-mail-subject") || "Freight quote request";

  var value = function (name) {
    var field = form.elements.namedItem(name);
    return field && "value" in field ? String(field.value).trim() : "";
  };

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var lines = [
      "Name: " + value("name"),
      "Company: " + (value("company") || "—"),
      "Phone: " + value("phone"),
      "Email: " + value("email"),
      "Origin: " + value("origin"),
      "Destination: " + value("destination"),
      "Freight type: " + value("freightType"),
      "Weight or dimensions: " + (value("weight") || "—"),
      "Pickup window: " + (value("pickup") || "—"),
      "Notes: " + (value("notes") || "—"),
    ];
    var summary = lines.join("\n");
    var subject = subjectBase + " — " + value("origin") + " to " + value("destination");
    var email = form.getAttribute("data-dispatch-email");
    var href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(summary);

    if (summaryEl) summaryEl.textContent = summary;
    if (mailtoEl) mailtoEl.setAttribute("href", href);
    if (result) {
      result.hidden = false;
      result.focus();
    }
    window.location.href = href;
  });
})();
