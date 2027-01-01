/* Shared script: consent banner, analytics opt-out, new-tab labels.
   To switch analytics on, put your Google Analytics 4 ID below (e.g. "G-XXXXXXXXXX"),
   then update the Cookie Policy (section 3). While the ID is empty, NO analytics code is ever loaded. */
(function () {
  var CONFIG = { analyticsId: "" };
  var KEY = "ras_consent_v1";
  var gpc = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";

  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify({ analytics: !!a, ts: new Date().toISOString() })); } catch (e) {} }

  function loadAnalytics() {
    if (!CONFIG.analyticsId || gpc || window.__rasGA) return;
    window.__rasGA = 1;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.analyticsId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CONFIG.analyticsId, { anonymize_ip: true });
  }
  function disableAnalytics() { if (CONFIG.analyticsId) window["ga-disable-" + CONFIG.analyticsId] = true; }

  var banner = null, opener = null;
  function closeBanner() { if (banner) { banner.hidden = true; } if (opener && opener.focus) { try { opener.focus(); } catch (e) {} } opener = null; }

  function build() {
    banner = document.createElement("div");
    banner.className = "cb";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-labelledby", "cbh");
    banner.hidden = true;
    var has = !!CONFIG.analyticsId;
    banner.innerHTML = has
      ? '<h2 id="cbh">Your privacy choices</h2><p>We would like to use analytics cookies to count visits and see which pages are useful. They stay off unless you accept. The website works fully if you reject. See our <a href="cookie-policy.html">Cookie Policy</a> and <a href="privacy-policy.html">Privacy Policy</a>.' + (gpc ? " Your browser is sending a privacy signal, so analytics will stay off." : "") + '</p><div class="row"><button type="button" data-a="yes">Accept analytics</button><button type="button" data-a="no">Reject analytics</button></div>'
      : '<h2 id="cbh">Cookies and your privacy</h2><p>This website does not use analytics, advertising or tracking cookies. It only remembers in your browser that you have seen this notice. Read our <a href="cookie-policy.html">Cookie Policy</a> and <a href="privacy-policy.html">Privacy Policy</a>.</p><div class="row"><button type="button" data-a="ok">OK, understood</button></div>';
    banner.addEventListener("click", function (e) {
      var a = e.target && e.target.getAttribute && e.target.getAttribute("data-a");
      if (!a) return;
      var yes = a === "yes";
      save(yes);
      if (yes) loadAnalytics(); else disableAnalytics();
      closeBanner();
    });
    var skip = document.querySelector(".skip");
    document.body.insertBefore(banner, skip ? skip.nextSibling : document.body.firstChild);
  }
  function openBanner(from) { if (!banner) build(); opener = from || null; banner.hidden = false; var b = banner.querySelector("button"); if (from && b) b.focus(); }

  function init() {
    var c = read();
    if (c && c.analytics && !gpc) loadAnalytics();
    if (!c) { openBanner(null); }
    document.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cookie-settings]") : null;
      if (t) { e.preventDefault(); openBanner(t); }
    });
    var links = document.querySelectorAll('a[target="_blank"]');
    for (var i = 0; i < links.length; i++) {
      if (!links[i].querySelector(".sr-nt")) {
        var s = document.createElement("span"); s.className = "sr sr-nt"; s.textContent = " (opens in a new tab)"; links[i].appendChild(s);
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
