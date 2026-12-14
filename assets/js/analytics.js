(() => {
  "use strict";
  const config = window.PORTFOLIO_ANALYTICS || {};
  const GA = /^G-[A-Z0-9]+$/.test(config.ga4 || "") ? config.ga4 : "";
  const CL = /^[a-z0-9]+$/i.test(config.clarity || "") ? config.clarity : "";
  const ROOT = "/Portafolio-product-designer/";
  // QA previews use their own preference and never initialize an SDK.
  const qaRoot = location.pathname.match(/^(.*\/test-QA\/)/)?.[1];
  const preview = !!qaRoot && document.currentScript?.hasAttribute("data-analytics-preview");
  const canonical = location.protocol === "https:" && location.hostname === "marinpittet.github.io" &&
    location.pathname.startsWith(ROOT);
  if (!preview && (!canonical || !GA && !CL)) return;
  const base = preview ? qaRoot : ROOT;
  const relative = location.pathname.slice(base.length);
  const normal = relative.replace(/index\.html$/, "");
  const policy = /^privacidad\/(?:index\.en\.html)?$/.test(normal);
  if (!policy && !/^(?:index\.en\.html|(?:caso-tef\/|analisis-ia\/|cv\/)(?:index\.en\.html)?|nps-report\/(?:overview|performance|friction|opportunities|methodology|print)\/)?$/.test(normal)) return;
  const mayTrack = canonical && !preview && !policy;
  const key = preview ? "am-portfolio-analytics-preview-v1" : "am-portfolio-analytics-v1";
  const english = document.documentElement.lang === "en" ||
    new URLSearchParams(location.search).get("lang") === "en";
  const consentValues = {ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"};
  const consent = value => ({...consentValues, analytics_storage: value});
  const clarityConsent = value => ({ad_Storage: "denied", analytics_Storage: value});
  let state = "";
  try { state = localStorage.getItem(key) || ""; } catch {}
  if (!["granted", "denied"].includes(state)) state = "";
  let started = false;
  const tr = (es, en) => english ? en : es;
  const route = normal.replace(/index\.en\.html$/, "").replace(/\/$/, "") || "home";

  function load(src) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.append(script);
  }
  // Never pass arbitrary query values, form contents, emails, telephone numbers
  // or raw link destinations as custom event parameters.
  function pageLocation() {
    const url = new URL(location.origin + ROOT + normal);
    const params = new URLSearchParams(location.search);
    if (route.startsWith("nps-report/")) {
      if (english) url.searchParams.set("lang", "en");
      if (["home", "case"].includes(params.get("from"))) url.searchParams.set("from", params.get("from"));
    }
    // Standard campaign attribution only; exclude report filters and arbitrary keys.
    for (const name of ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_term", "utm_content"]) {
      const value = params.get(name);
      if (value && value.length <= 100 && !/@|%40|\b\d{7,}\b/i.test(value)) url.searchParams.set(name, value);
    }
    return url.href;
  }
  function safeReferrer() {
    try {
      const url = new URL(document.referrer);
      return url.origin === location.origin && url.pathname.startsWith(ROOT)
        ? url.origin + url.pathname : url.origin + "/";
    } catch { return ""; }
  }
  function event(name, data = {}) {
    if (state !== "granted" || !started) return;
    if (GA) window.gtag("event", name, {portfolio_page: route, site_language: english ? "en" : "es", ...data});
    if (CL) window.clarity("event", name + (data.destination ? "_" + data.destination : ""));
  }
  function start() {
    if (!mayTrack || started || state !== "granted") return;
    started = true;
    if (GA) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("consent", "default", consent("denied"));
      window.gtag("consent", "update", consent("granted"));
      window.gtag("js", new Date());
      window.gtag("config", GA, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: pageLocation(), page_referrer: safeReferrer(), cookie_path: ROOT
      });
      window.gtag("event", "page_view", {
        page_location: pageLocation(), page_referrer: safeReferrer(), page_title: document.title,
        portfolio_page: route, site_language: english ? "en" : "es"
      });
      load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA));
    }
    if (CL) {
      document.querySelectorAll('.cv-contact, a[href^="mailto:"], a[href^="tel:"]').forEach(
        el => el.setAttribute("data-clarity-mask", "true")
      );
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity("consentv2", clarityConsent("granted"));
      window.clarity("set", "portfolio_page", route);
      window.clarity("set", "site_language", english ? "en" : "es");
      load("https://www.clarity.ms/tag/" + encodeURIComponent(CL));
    }
  }
  function expireAnalyticsCookies() {
    for (const name of document.cookie.split(";").map(c => c.trim().split("=")[0])) {
      if (!/^_ga(?:_|$)|^_clck$|^_clsk$/.test(name)) continue;
      for (const path of [ROOT, "/"]) {
        document.cookie = name + "=; Max-Age=0; Path=" + path + "; Secure; SameSite=Lax";
        document.cookie = name + "=; Max-Age=0; Path=" + path + "; Domain=" + location.hostname + "; Secure; SameSite=Lax";
      }
    }
  }
  function choose(value) {
    const hadStarted = started;
    const wasGranted = state === "granted";
    state = value;
    try { localStorage.setItem(key, value); } catch {
      // With unavailable storage the visitor can choose for this page only.
      if (value === "denied" && hadStarted) state = "";
    }
    if (value === "granted") start();
    if (value === "denied" && hadStarted) {
      if (GA) {
        window["ga-disable-" + GA] = true;
        window.gtag("consent", "update", consent("denied"));
      }
      if (CL) window.clarity("consentv2", clarityConsent("denied"));
      expireAnalyticsCookies();
      // The SDKs cannot be reliably unloaded. Reload with the saved opt-out.
      location.reload();
      return;
    }
    if (value === "denied" && wasGranted && !preview && !hadStarted) expireAnalyticsCookies();
    panel.hidden = true;
    settings.hidden = false;
    settings.setAttribute("aria-expanded","false");
    settings.focus({preventScroll:true});
  }

  // Non-modal consent controls; no tracking is requested before an affirmative
  // choice. Both buttons use the same visual weight, with a persistent control.
  const panel = document.createElement("section");
  panel.className = "analytics-consent";
  panel.id = "analytics-consent";
  panel.setAttribute("aria-labelledby", "analytics-consent-title");
  panel.hidden = policy || !!state;
  const heading = document.createElement("h2");
  heading.id = "analytics-consent-title";
  heading.textContent = tr("Privacidad y analítica", "Privacy and analytics");
  const copy = document.createElement("p");
  const hasGA = preview || !!GA;
  const hasCL = preview || !!CL;
  const services = [hasGA && "Google Analytics", hasCL && "Microsoft Clarity"].filter(Boolean).join(tr(" y ", " and "));
  copy.textContent = tr(
    "Con tu permiso, utilizo " + services + " para " + (hasCL ? (hasGA ? "medir visitas y analizar sesiones de navegación" : "analizar sesiones de navegación") : "medir visitas") + ", con el objetivo de mejorar este portafolio. Puedes cambiar tu decisión en cualquier momento.",
    "With your permission, I use " + services + " to " + (hasCL ? (hasGA ? "measure visits and analyze browsing sessions" : "analyze browsing sessions") : "measure visits") + ", with the aim of improving this portfolio. You can change your decision at any time."
  );
  function policyLink() {
    const link = document.createElement("a");
    link.href = base + "privacidad/" + (english ? "index.en.html" : "");
    link.textContent = tr("Política de privacidad", "Privacy policy");
    return link;
  }
  const more = document.createElement("p");
  more.className = "analytics-details";
  more.append(policyLink());
  const controls = document.createElement("div");
  controls.className = "analytics-actions";
  for (const [value, label] of [["denied", tr("Rechazar", "Decline")], ["granted", tr("Aceptar", "Accept")]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => choose(value));
    controls.append(button);
  }
  panel.append(heading, copy, more, controls);
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "analytics-settings";
  settings.textContent = tr("Preferencias de privacidad", "Privacy preferences");
  settings.setAttribute("aria-controls", panel.id);
  settings.setAttribute("aria-expanded", "false");
  settings.hidden = !policy && !state;
  settings.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    settings.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) controls.querySelector("button").focus();
  });
  // Keep controls away from editorial navigation and inside document flow when
  // consent has already been chosen.
  const privacyLinks = document.createElement("div");
  privacyLinks.className = "analytics-links";
  if (!policy) privacyLinks.append(policyLink());
  privacyLinks.append(settings);
  (document.querySelector("main .footer > div") || document.querySelector("main footer") || document.querySelector("main") || document.body).append(privacyLinks);
  document.body.append(panel);
  if (state === "granted") start();
  // A withdrawal in the policy or another tab also stops an open tracked page.
  window.addEventListener("storage", e => {
    if (e.key === key && e.newValue === "denied" && state === "granted") choose("denied");
  });

  if (!mayTrack) return;
  document.addEventListener("click", e => {
    const target = e.target.closest?.("a, button");
    if (!target || target.closest(".analytics-consent")) return;
    if (target.id === "download-cv") { event("cv_download_click"); return; }
    if (target.id === "do-print") { event("nps_print_click"); return; }
    if (target.tagName !== "A") return;
    const href = target.getAttribute("href") || "";
    if (href.startsWith("mailto:")) { event("contact_click", {destination:"email"}); return; }
    if (href.startsWith("tel:")) { event("contact_click", {destination:"phone"}); return; }
    if (href.startsWith("#")) {
      const anchor = href.slice(1);
      if (/^[a-z0-9-]{1,64}$/i.test(anchor) && document.getElementById(anchor))
        event("section_navigation", {destination:anchor});
      return;
    }
    let link;
    try { link = new URL(target.href); } catch { return; }
    if (link.hostname === "www.linkedin.com" && link.pathname.startsWith("/in/andres-marin-pittet-09276562")) {
      event("contact_click", {destination:"linkedin"}); return;
    }
    if (link.origin !== location.origin || !link.pathname.startsWith(ROOT)) return;
    const path = link.pathname.slice(ROOT.length);
    if (target.lang === "es" || target.lang === "en") { event("language_switch", {destination:target.lang}); return; }
    if (/^cv\/(?:index(?:\.en)?\.html)?$/.test(path)) event("cv_open_click");
    else if (/^(caso-tef|analisis-ia)\/(?:index(?:\.en)?\.html)?$/.test(path)) event("case_open_click",{destination:path.split("/")[0]});
    else if (/^nps-report\/downloads\/informe-nps-(es|en)\.pdf$/.test(path)) event("nps_pdf_download_click");
    else if (/^nps-report\/overview\/(?:index\.html)?$/.test(path) && !route.startsWith("nps-report/")) event("nps_open_click");
  }, true);
})();
