"use strict";

const container = document.getElementById("logContainer");
const statusEl = document.getElementById("status");
const lineCountEl = document.getElementById("lineCount");
const sourceFilter = document.getElementById("sourceFilter");
const levelFilter = document.getElementById("levelFilter");
const searchBox = document.getElementById("searchBox");
const autoScrollCb = document.getElementById("autoScroll");
const clearBtn = document.getElementById("clearBtn");
const themeToggle = document.getElementById("themeToggle");
const errorBanner = document.getElementById("errorBanner");
const errorText = document.getElementById("errorText");
const errorDismiss = document.getElementById("errorDismiss");

const THEME_ICONS = {
  light:
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  dark:
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
};

const I18N = {
  en: {
    pageTitle: "logpipe",
    allSources: "all sources",
    allLevels: "all levels",
    levelCritical: "critical",
    levelError: "error",
    levelWarning: "warning",
    levelInfo: "info",
    levelDebug: "debug",
    searchPlaceholder: "search...",
    autoScroll: "auto-scroll",
    clear: "clear",
    langLabel: "Language",
    toggleTheme: "Toggle theme",
    sourceFilterAria: "Source filter",
    levelFilterAria: "Level filter",
    dismiss: "Dismiss",
    connecting: "connecting...",
    connected: "connected",
    disconnected: "disconnected - reconnecting...",
    emptyLogs: "Waiting for logs...",
    emptyFiltered: "No log lines match the current filter.",
    linesCount: (n) => `${n} ${n === 1 ? "line" : "lines"}`,
    sourcesLoadError: (detail) => `Failed to load sources: ${detail}`,
    malformedMessage: "Received malformed log message from stream.",
  },
  uk: {
    pageTitle: "logpipe — переглядач логів",
    allSources: "усі джерела",
    allLevels: "усі рівні",
    levelCritical: "критичний",
    levelError: "помилка",
    levelWarning: "попередження",
    levelInfo: "інфо",
    levelDebug: "налагодження",
    searchPlaceholder: "пошук...",
    autoScroll: "автопрокрутка",
    clear: "очистити",
    langLabel: "Мова",
    toggleTheme: "Змінити тему",
    sourceFilterAria: "Фільтр джерел",
    levelFilterAria: "Фільтр рівнів",
    dismiss: "Закрити",
    connecting: "підключення...",
    connected: "підключено",
    disconnected: "відключено — повторне підключення...",
    emptyLogs: "Очікування логів...",
    emptyFiltered: "Немає рядків логів за поточним фільтром.",
    linesCount: (n) => `${n} ${ukPluralLines(n)}`,
    sourcesLoadError: (detail) => `Не вдалося завантажити джерела: ${detail}`,
    malformedMessage: "Отримано пошкоджене повідомлення логу з потоку.",
  },
};

function ukPluralLines(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "рядок";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "рядки";
  return "рядків";
}

let allLines = [];
const MAX_LINES = 2000;
let ws = null;
let connectionState = "connecting";
let currentLang = "en";

function getStoredLang() {
  const stored = localStorage.getItem("lang");
  return stored === "uk" || stored === "en" ? stored : "en";
}

function t(key, ...args) {
  const dict = I18N[currentLang] || I18N.en;
  const val = dict[key] !== undefined ? dict[key] : I18N.en[key];
  return typeof val === "function" ? val(...args) : val;
}

// ---------- Theme ----------
function applyTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", normalized);
  localStorage.setItem("theme", normalized);
  themeToggle.querySelector(".theme-icon").innerHTML = THEME_ICONS[normalized];
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});
applyTheme(localStorage.getItem("theme") || "light");

// ---------- Errors ----------
function showError(message) {
  errorText.textContent = message;
  errorBanner.classList.remove("hidden");
}

function clearError() {
  errorBanner.classList.add("hidden");
  errorText.textContent = "";
}

errorDismiss.addEventListener("click", clearError);

// ---------- Status & Localization ----------
function updateStatus(state) {
  connectionState = state;
  statusEl.textContent = t(state);
  if (state === "connected") {
    statusEl.className = "status connected";
  } else if (state === "disconnected") {
    statusEl.className = "status disconnected";
  } else {
    statusEl.className = "status";
  }
}

function updateLineCount() {
  lineCountEl.textContent = t("linesCount", allLines.length);
}

function applyLanguage(lang) {
  currentLang = lang === "uk" ? "uk" : "en";
  localStorage.setItem("lang", currentLang);
  document.documentElement.lang = currentLang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });

  sourceFilter.setAttribute("aria-label", t("sourceFilterAria"));
  levelFilter.setAttribute("aria-label", t("levelFilterAria"));
  themeToggle.setAttribute("title", t("toggleTheme"));
  themeToggle.setAttribute("aria-label", t("toggleTheme"));
  errorDismiss.setAttribute("aria-label", t("dismiss"));

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  updateStatus(connectionState);
  updateLineCount();
  rerender();
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.lang === currentLang) return;
    applyLanguage(btn.dataset.lang);
  });
});

// ---------- WebSocket & Logs ----------
function connect() {
  const proto = location.protocol === "https:" ? "wss" : "ws";
  updateStatus("connecting");
  ws = new WebSocket(`${proto}://${location.host}/ws/logs`);

  ws.onopen = () => {
    updateStatus("connected");
  };

  ws.onclose = () => {
    updateStatus("disconnected");
    setTimeout(connect, 3000);
  };

  ws.onerror = () => {
    updateStatus("disconnected");
  };

  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      if (msg && typeof msg === "object") {
        addLine(msg);
      }
    } catch (err) {
      console.error("Failed to parse WebSocket log message:", err);
      showError(t("malformedMessage"));
    }
  };
}

function removeEmptyState() {
  const existing = container.querySelector(".empty-state");
  if (existing) existing.remove();
}

function renderEmptyState() {
  if (container.querySelector(".log-line")) return;
  removeEmptyState();
  const empty = document.createElement("div");
  empty.className = "empty-state";
  empty.textContent = allLines.length > 0 ? t("emptyFiltered") : t("emptyLogs");
  container.appendChild(empty);
}

function addLine(msg) {
  allLines.push(msg);
  if (allLines.length > MAX_LINES) {
    allLines = allLines.slice(-MAX_LINES);
  }

  if (shouldShow(msg)) {
    removeEmptyState();
    renderLine(msg);
  } else if (!container.querySelector(".log-line")) {
    renderEmptyState();
  }

  updateLineCount();
}

function shouldShow(msg) {
  const src = sourceFilter.value;
  const lvl = levelFilter.value;
  const q = searchBox.value.toLowerCase();

  if (src && msg.source !== src) return false;
  if (lvl && msg.level !== lvl) return false;
  if (q && !String(msg.line || "").toLowerCase().includes(q)) return false;
  return true;
}

function renderLine(msg) {
  const div = document.createElement("div");
  div.className = "log-line";

  const rawTs = String(msg.ts || "");
  const ts = rawTs.includes("T") ? rawTs.split("T")[1].split(".")[0] : rawTs;
  const level = String(msg.level || "info").toLowerCase();

  const tsSpan = document.createElement("span");
  tsSpan.className = "ts";
  tsSpan.textContent = ts;

  const srcSpan = document.createElement("span");
  srcSpan.className = "source";
  srcSpan.textContent = `[${msg.source || "app"}]`;

  const lvlSpan = document.createElement("span");
  lvlSpan.className = `level-${level}`;
  lvlSpan.textContent = `[${level.toUpperCase()}]`;

  const txtSpan = document.createElement("span");
  txtSpan.className = "text";
  txtSpan.textContent = msg.line || "";

  div.appendChild(tsSpan);
  div.appendChild(srcSpan);
  div.appendChild(lvlSpan);
  div.appendChild(document.createTextNode(" "));
  div.appendChild(txtSpan);

  container.appendChild(div);

  if (autoScrollCb.checked) {
    container.scrollTop = container.scrollHeight;
  }
}

function rerender() {
  container.innerHTML = "";
  const visible = allLines.filter(shouldShow);
  if (visible.length === 0) {
    renderEmptyState();
    return;
  }
  visible.forEach(renderLine);
}

clearBtn.onclick = () => {
  allLines = [];
  updateLineCount();
  rerender();
};

sourceFilter.onchange = rerender;
levelFilter.onchange = rerender;

let searchTimeout;
searchBox.oninput = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(rerender, 200);
};

async function loadSources() {
  try {
    const res = await fetch("/api/sources");
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const sources = await res.json();
    if (!Array.isArray(sources)) {
      throw new Error("Invalid sources payload");
    }
    sources.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name;
      sourceFilter.appendChild(opt);
    });
  } catch (err) {
    console.error("Failed to load sources:", err);
    showError(t("sourcesLoadError", err.message));
  }
}

applyLanguage(getStoredLang());
loadSources();
connect();
