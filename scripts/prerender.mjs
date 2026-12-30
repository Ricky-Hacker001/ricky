/**
 * Runs after `vite build`: writes every page as ready-made HTML with its own
 * title, description and share image, plus 404.html and sitemap.xml.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const SITE = "https://ricky-neon.vercel.app";
const DIST = "dist";
const TEMP = "dist-ssr";

const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Replaces exactly one match, so a change to index.html can't silently break a page. */
const swap = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found in index.html`);
  return html.replace(pattern, () => value);
};

await build({ logLevel: "error", build: { ssr: "src/entry-server.tsx", outDir: TEMP, copyPublicDir: false } });
const { render, pages } = await import(pathToFileURL(join(process.cwd(), TEMP, "entry-server.js")).href);
const template = readFileSync(join(DIST, "index.html"), "utf8");

const compose = ({ path, title, description, image, article }, { missing = false } = {}) => {
  let html = swap(template, /<div id="root"><\/div>/, `<div id="root" data-page="${missing ? "404" : path}">${render(path)}</div>`);
  if (title) {
    html = swap(html, /<title>.*?<\/title>/, `<title>${escape(title)}</title>`);
    html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escape(title)}" />`);
  }
  if (description) {
    html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${escape(description)}" />`);
    html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escape(description)}" />`);
  }
  if (image && existsSync(join(DIST, image))) {
    html = swap(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${SITE}${image}" />`);
  }
  if (article) html = swap(html, /<meta property="og:type"[^>]*>/, `<meta property="og:type" content="article" />`);
  // Only the home page shows the portrait straight away.
  if (path !== "/") html = swap(html, /\s*<link rel="preload" as="image"[^>]*>/, "");
  html = swap(html, /<meta property="og:url"[^>]*>/, missing ? "" : `<meta property="og:url" content="${SITE}${path}" />`);
  return swap(html, /<\/head>/, `${missing ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${SITE}${path}" />`}\n  </head>`);
};

const write = (file, text) => {
  mkdirSync(dirname(join(DIST, file)), { recursive: true });
  writeFileSync(join(DIST, file), text);
};

for (const page of pages) write(join(page.path, "index.html"), compose(page));
write("404.html", compose({ path: "/404", title: "Page not found | Ricky" }, { missing: true }));
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
rmSync(TEMP, { recursive: true, force: true });
console.log(`prerendered ${pages.length} pages, 404.html and sitemap.xml`);
