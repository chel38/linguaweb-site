import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sourceDir = path.resolve(root, "..", "LinguaWeb/Resources/Legal");
const outputDir = path.join(root, "legal");

const docs = [
  {
    id: "terms",
    file: "TermsOfUse.txt",
    title: "Пользовательское соглашение",
    short: "Соглашение",
    description: "Правила использования LinguaWeb и ответственность при работе со сторонними сайтами."
  },
  {
    id: "privacy",
    file: "PrivacyPolicy.txt",
    title: "Политика конфиденциальности",
    short: "Конфиденциальность",
    description: "Какие данные обрабатываются, кому передаются и как защищаются."
  },
  {
    id: "consent",
    file: "DataConsent.txt",
    title: "Согласие на обработку данных",
    short: "Согласие",
    description: "Отдельное согласие на передачу текста страницы выбранному сервису перевода."
  }
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isHeading(line) {
  const clean = line.trim();
  if (!clean || clean.length > 110) return false;
  if (/^\d+(?:\.\d+)*\.?\s+[А-ЯЁA-Z0-9 ,«»()\-—]+$/.test(clean)) return true;
  if (
    clean === clean.toUpperCase() &&
    /[А-ЯЁA-Z]/.test(clean) &&
    !clean.endsWith(".") &&
    !clean.startsWith("[")
  ) return true;
  return false;
}

function renderBody(text) {
  const lines = text
    .replaceAll("\r\n", "\n")
    .split("\n")
    .map((line) => line.trimEnd());

  // The first non-empty line repeats the title.
  const firstContent = lines.findIndex((line) => line.trim());
  if (firstContent >= 0) lines.splice(firstContent, 1);

  const output = [];
  let paragraph = [];
  let list = [];

  const flushParagraph = () => {
    const value = paragraph.join(" ").trim();
    if (value) output.push(`<p>${escapeHtml(value)}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!list.length) return;
    output.push(`<ul>${list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`);
    list = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (
      /^(Дата|Версия|Владелец|Контактная информация|Наименование|Юридический адрес|Электронная почта|Официальный сайт|Дата публикации)/i.test(line)
    ) {
      flushParagraph();
      flushList();
      output.push(`<p class="doc-meta-line">${escapeHtml(line)}</p>`);
      continue;
    }

    if (isHeading(line)) {
      flushParagraph();
      flushList();
      output.push(`<h2>${escapeHtml(line)}</h2>`);
      continue;
    }

    if (/^[-•]\s+/.test(line)) {
      flushParagraph();
      list.push(line.replace(/^[-•]\s+/, ""));
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return output.join("\n");
}

function header(active) {
  return `
  <header class="site-header">
    <div class="container nav-shell">
      <a class="brand" href="../index.html" aria-label="LinguaWeb — на главную">
        <img src="../assets/app-icon.png" width="38" height="38" alt="">
        <span>LINGUAWEB</span>
      </a>
      <nav class="desktop-nav" aria-label="Главная навигация">
        <a href="../index.html#engine">Движок</a>
        <a href="../index.html#design">DOM</a>
        <a href="../index.html#features">Возможности</a>
        <a href="../index.html#install">Установка</a>
        <a href="terms.html" class="${active === "terms" ? "is-current" : ""}">Документы</a>
      </nav>
      <div class="nav-actions">
        <a class="icon-button legal-home" href="../index.html" aria-label="На главную" title="На главную">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 11 8-7 8 7v9h-5v-6H9v6H4Z"></path></svg>
        </a>
        <button class="icon-button theme-toggle" type="button" aria-label="Переключить тему" title="Переключить тему">
          <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"></path></svg>
          <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.6 6.6 0 0 0 21 12.8Z"></path></svg>
        </button>
        <a class="button button--small button--primary nav-download" href="../index.html#install">Установить</a>
      </div>
    </div>
  </header>`;
}

function aside(active) {
  return `
    <aside class="legal-aside" aria-label="Документы">
      ${docs.map((doc) => `<a href="${doc.id}.html" class="${doc.id === active ? "is-current" : ""}">${doc.title}</a>`).join("")}
      <a class="legal-back" href="../index.html">← На главную</a>
    </aside>`;
}

function footer() {
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">
        <a class="brand" href="../index.html"><img src="../assets/app-icon.png" width="34" height="34" alt=""><span>LINGUAWEB</span></a>
        <p>Переводчик веб-страниц для iPhone.<br>Дизайн остаётся. Смысл меняется.</p>
      </div>
      <div class="footer-col">
        <h4>Продукт</h4>
        <a href="../index.html#engine">Smart Engine</a>
        <a href="../index.html#design">Сохранение DOM</a>
        <a href="../index.html#install">Установка</a>
      </div>
      <div class="footer-col">
        <h4>Документы</h4>
        ${docs.map((doc) => `<a href="${doc.id}.html">${doc.short}</a>`).join("")}
      </div>
      <div class="footer-col">
        <h4>Ссылки</h4>
        <a href="https://github.com/chel38/linguaweb-releases">Релизы</a>
        <a href="https://cdn.jsdelivr.net/gh/chel38/linguaweb-releases@main/latest.json">Обновления</a>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© <span id="year">2026</span> LinguaWeb</span>
      <span>Автоматический перевод может содержать ошибки.</span>
    </div>
  </footer>`;
}

function documentPage(doc, body) {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${doc.title} — LinguaWeb</title>
  <meta name="description" content="${doc.description}">
  <meta name="theme-color" content="#fbfbfe">
  <link rel="icon" href="../assets/favicon.png" type="image/png">
  <link rel="stylesheet" href="../styles.css">
  <script>
    (() => {
      document.documentElement.classList.add("js");
      const stored = localStorage.getItem("lw-theme");
      const theme = stored || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.dataset.theme = theme;
    })();
  </script>
</head>
<body class="legal-page">
  <a class="skip-link" href="#content">Перейти к содержанию</a>
  <div class="aurora" aria-hidden="true">
    <span class="aurora-orb aurora-orb--one"></span>
    <span class="aurora-orb aurora-orb--two"></span>
    <span class="grid-glow"></span>
  </div>
  ${header(doc.id)}
  <main id="content">
    <section class="legal-hero container">
      <span class="kicker">Правовые документы</span>
      <h1>${doc.title}</h1>
      <p>${doc.description} Версия 1.0 · 14 декабря 2026 г.</p>
    </section>
    <div class="container legal-layout">
      ${aside(doc.id)}
      <article class="legal-document">
        <div class="doc-meta"><span>Версия 1.0</span><span>14 декабря 2026 г.</span><span>${doc.short}</span></div>
        <div class="doc-note">Перед публикацией приложения заполните реквизиты владельца, контактный email и применимое законодательство. Текст не является юридической консультацией.</div>
        ${body}
      </article>
    </div>
  </main>
  ${footer()}
  <script src="../script.js"></script>
</body>
</html>`;
}

function indexPage() {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Документы — LinguaWeb</title>
  <meta name="description" content="Пользовательское соглашение, политика конфиденциальности и согласие на обработку данных LinguaWeb.">
  <meta name="theme-color" content="#fbfbfe">
  <link rel="icon" href="../assets/favicon.png" type="image/png">
  <link rel="stylesheet" href="../styles.css">
  <script>
    (() => {
      document.documentElement.classList.add("js");
      const stored = localStorage.getItem("lw-theme");
      const theme = stored || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.dataset.theme = theme;
    })();
  </script>
</head>
<body class="legal-page">
  <a class="skip-link" href="#content">Перейти к содержанию</a>
  <div class="aurora" aria-hidden="true">
    <span class="aurora-orb aurora-orb--one"></span>
    <span class="aurora-orb aurora-orb--two"></span>
    <span class="grid-glow"></span>
  </div>
  ${header("")}
  <main id="content">
    <section class="legal-hero container">
      <span class="kicker">Прозрачно</span>
      <h1>Документы<br>LinguaWeb.</h1>
      <p>Три документа, с которыми можно ознакомиться до начала использования перевода.</p>
    </section>
    <div class="container legal-index-grid">
      ${docs.map((doc, index) => `
        <a class="legal-index-card" href="${doc.id}.html">
          <span>0${index + 1}</span>
          <h2>${doc.title}</h2>
          <p>${doc.description}</p>
          <b>Открыть ↗</b>
        </a>`).join("")}
    </div>
  </main>
  ${footer()}
  <script src="../script.js"></script>
</body>
</html>`;
}

fs.mkdirSync(outputDir, { recursive: true });
for (const doc of docs) {
  const source = fs.readFileSync(path.join(sourceDir, doc.file), "utf8");
  fs.writeFileSync(
    path.join(outputDir, `${doc.id}.html`),
    documentPage(doc, renderBody(source)),
    "utf8"
  );
  console.log(`legal/${doc.id}.html`);
}
fs.writeFileSync(path.join(outputDir, "index.html"), indexPage(), "utf8");
console.log("legal/index.html");
