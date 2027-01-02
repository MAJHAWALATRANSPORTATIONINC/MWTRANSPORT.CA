(function () {
  var shareBtn = document.querySelector("[data-share-home]");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var url = "https://majhewala.com/";
      if (navigator.share) {
        navigator.share({ url: url, title: "majhewala.com" }).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
    });
  }

  document.querySelectorAll('a[href="#quote"]').forEach(function (link) {
    link.addEventListener("click", function () {
      document.body.classList.remove("ad-lock");
      var ad = document.getElementById("ad");
      if (ad) ad.classList.add("is-released");
    });
  });

  var form = document.querySelector("[data-quote-form]");
  if (!form) return;

  var result = document.querySelector("[data-quote-result]");
  var summaryEl = document.querySelector("[data-quote-summary]");
  var mailtoEl = document.querySelector("[data-quote-mailto]");
  var subjectBase = form.getAttribute("data-mail-subject") || "Freight quote request";

  function value(name) {
    var field = form.elements.namedItem(name);
    return field && "value" in field ? String(field.value).trim() : "";
  }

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
