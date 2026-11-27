// ===== Configuración =====
// Enlace de la app en la App Store. Cambia el número por el "ID de Apple" de la app
// (App Store Connect → tu app → Información de la app → ID de Apple).
const APP_STORE_URL = "https://apps.apple.com/app/idXXXXXXXXXX";
const SUPPORT_EMAIL = "titanestudiosorg@gmail.com";

// ===== Idioma =====
const TEXTS = window.WC87_TEXTS;
const NAMES = window.WC87_LANGS;

function detectLang() {
  const param = new URLSearchParams(location.search).get("lang");
  if (param && TEXTS[param]) return param;
  try {
    const saved = localStorage.getItem("wc87-lang");
    if (saved && TEXTS[saved]) return saved;
  } catch (e) {}
  for (const raw of navigator.languages || [navigator.language || "en"]) {
    const l = raw.toLowerCase();
    if (l.startsWith("pt")) return l.includes("br") ? "pt-BR" : "pt-PT";
    if (l.startsWith("zh")) return "zh-Hans";
    const base = l.split("-")[0];
    if (TEXTS[base]) return base;
  }
  return "en";
}

function applyLang(lang) {
  const t = TEXTS[lang] || TEXTS.en;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
  const titleKey = document.body.dataset.title;
  if (titleKey && t[titleKey]) {
    document.title = titleKey === "meta_home" ? "Watch Calculator 87" : `${t[titleKey]} · Watch Calculator 87`;
  }
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", t.meta_home);
  // Los enlaces internos conservan el idioma elegido
  document.querySelectorAll("a[data-page]").forEach(a => {
    a.href = `${a.dataset.page}?lang=${encodeURIComponent(lang)}`;
  });
}

function setupLangSelect(current) {
  const sel = document.querySelector(".lang");
  if (!sel) return;
  for (const [code, name] of Object.entries(NAMES)) {
    const o = document.createElement("option");
    o.value = code; o.textContent = name;
    if (code === current) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener("change", () => {
    const lang = sel.value;
    try { localStorage.setItem("wc87-lang", lang); } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang(lang);
  });
}

// ===== Enlaces =====
function setupLinks() {
  document.querySelectorAll("[data-appstore]").forEach(a => { a.href = APP_STORE_URL; });
  document.querySelectorAll("[data-mail]").forEach(a => {
    a.href = `mailto:${SUPPORT_EMAIL}?subject=Watch%20Calculator%2087`;
  });
  document.querySelectorAll("[data-mail-text]").forEach(el => { el.textContent = SUPPORT_EMAIL; });
}

// ===== Aparición al hacer scroll =====
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

// ===== Calculadora animada del reloj =====
function setupWatchDemo() {
  const result = document.querySelector(".result");
  const expr = document.querySelector(".expr");
  if (!result) return;
  const clock = document.querySelector(".clock");
  if (clock) {
    const d = new Date();
    clock.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  const keyEl = label => [...document.querySelectorAll(".key")].find(k => k.textContent.trim() === label);
  const demos = [
    { keys: ["9", "8", "7", "×", "6", "5", "="], out: "64155" },
    { keys: ["2", "0", "0", "+", "2", "1", "%", "="], pct: "42", out: "242" },
    { keys: ["4", "8", "÷", "6", "="], out: "8" },
  ];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { expr.textContent = "987 × 65 ="; result.textContent = "64155"; return; }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    let i = 0;
    while (true) {
      const demo = demos[i % demos.length];
      expr.textContent = ""; result.textContent = "0";
      let cur = "", left = "", op = "";
      for (const k of demo.keys) {
        const el = keyEl(k);
        if (el) { el.classList.add("pressed"); setTimeout(() => el.classList.remove("pressed"), 170); }
        if (/[0-9]/.test(k)) {
          cur += k; result.textContent = cur;
        } else if (k === "%") {
          cur = demo.pct; result.textContent = cur;
        } else if (k === "=") {
          expr.textContent = `${left} ${op} ${cur} =`; result.textContent = demo.out;
        } else {
          left = cur; op = k; cur = ""; expr.textContent = `${left} ${op}`;
        }
        await sleep(330);
      }
      await sleep(2300);
      i++;
    }
  })();
}

// ===== Inicio =====
const LANG = detectLang();
setupLangSelect(LANG);
applyLang(LANG);
setupLinks();
setupReveal();
setupWatchDemo();
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
