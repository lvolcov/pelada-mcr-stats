// After `vite build`, injects Open Graph / Twitter Card meta tags so links
// shared on WhatsApp, iMessage, Slack etc. show a title/description/image
// card. The site is a pure client-rendered SPA (no SSR), and link-preview
// bots don't run JS — they only read the raw HTML <head> — so a single
// index.html can't carry different cards for different routes. The fix:
// write a second, pre-rendered copy of index.html into a `retrospectiva2026/`
// folder with its own card. GitHub Pages serves a folder's index.html for an
// exact path match before ever falling back to the generic 404.html SPA
// redirect, so this is picked up directly, no redirect involved.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const SITE = "https://lvolcov.github.io/pelada-mcr-stats";

function withMeta(html, { title, description, url, image, imageWidth, imageHeight, cardType }) {
  const dims = [
    imageWidth && `    <meta property="og:image:width" content="${imageWidth}" />`,
    imageHeight && `    <meta property="og:image:height" content="${imageHeight}" />`,
  ]
    .filter(Boolean)
    .join("\n");
  const block = `    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
${dims}
    <meta name="twitter:card" content="${cardType}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <title>`;
  return html.replace("    <title>", block);
}

const indexPath = path.join(DIST, "index.html");
if (!fs.existsSync(indexPath)) {
  console.log("postbuild-og: no dist/index.html, skipping (not a production build)");
  process.exit(0);
}
const baseHtml = fs.readFileSync(indexPath, "utf8");

fs.writeFileSync(
  indexPath,
  withMeta(baseHtml, {
    title: "Pelada MCR · Manchester",
    description: "A melhor pelada brasileira em Manchester 🇧🇷⚽ — estatísticas, rankings e retrospectivas da temporada.",
    url: `${SITE}/`,
    image: `${SITE}/icon-512.png`,
    cardType: "summary",
  })
);

const retroDir = path.join(DIST, "retrospectiva2026");
fs.mkdirSync(retroDir, { recursive: true });
fs.writeFileSync(
  path.join(retroDir, "index.html"),
  withMeta(baseHtml, {
    title: "Retrospectiva 2026 — Pelada MCR",
    description:
      "Artilheiro, maior sequência, duplas mais afinadas e mais — o resumo do nosso ano de pelada em Manchester ⚽🇧🇷",
    url: `${SITE}/retrospectiva2026`,
    image: `${SITE}/photos/2026-12-07.jpg`,
    imageWidth: 1600,
    imageHeight: 900,
    cardType: "summary_large_image",
  })
);

console.log("postbuild-og: wrote default + retrospectiva2026 OG card variants");
