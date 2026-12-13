import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const dataUri = async (file, mime = "image/png") =>
  `data:${mime};base64,${(await readFile(file)).toString("base64")}`;

const chart = `
<svg viewBox="0 0 640 420" role="img" aria-label="Trading chart with buy and sell signal markers" style="width:100%;height:auto;display:block">
  <defs>
    <linearGradient id="chart-panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0d1a30"/><stop offset="100%" stop-color="#070e1c"/>
    </linearGradient>
    <linearGradient id="chart-line" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#7dd3fc"/>
    </linearGradient>
    <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
    <filter id="chart-glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect x="1" y="1" width="638" height="418" rx="20" fill="url(#chart-panel)" stroke="#1e3a5f"/>
  ${[80, 140, 200, 260, 320, 380].map((y) => `<line x1="24" x2="616" y1="${y}" y2="${y}" stroke="#12233c" stroke-dasharray="3 6"/>`).join("")}
  ${[110, 210, 310, 410, 510].map((x) => `<line x1="${x}" x2="${x}" y1="36" y2="392" stroke="#102036" stroke-dasharray="3 6"/>`).join("")}
  <path d="M24 366 C 70 356, 96 336, 132 340 C 176 346, 190 318, 226 300 C 262 282, 276 296, 310 268 C 344 240, 360 252, 394 228 C 428 204, 448 214, 482 192 C 516 170, 540 184, 566 156 C 586 136, 604 128, 618 118 L 618 392 L 24 392 Z" fill="url(#chart-fill)" opacity=".55"/>
  ${[
    [30, 342, 358, 366, 334],
    [72, 352, 330, 358, 324],
    [114, 328, 344, 350, 320],
    [156, 344, 318, 350, 310],
    [198, 316, 292, 324, 286],
    [240, 290, 312, 320, 282],
    [282, 312, 284, 318, 276],
    [324, 282, 258, 290, 250],
    [366, 256, 274, 282, 248],
    [408, 272, 240, 278, 232],
    [450, 238, 214, 246, 206],
    [492, 212, 232, 240, 204],
    [534, 230, 196, 238, 188],
    [576, 194, 172, 200, 164],
  ]
    .map(([x, open, close, high, low]) => {
      const bullish = close <= open;
      const top = Math.min(open, close);
      const height = Math.max(Math.abs(close - open), 4);
      const color = bullish ? "#34d399" : "#f87171";
      return `<line x1="${x + 8}" x2="${x + 8}" y1="${high}" y2="${low}" stroke="${color}" stroke-opacity=".75" stroke-width="1.6"/><rect x="${x}" y="${top}" width="16" height="${height}" rx="2" fill="${color}" fill-opacity=".9"/>`;
    })
    .join("")}
  <path d="M32 350 C 88 344, 118 326, 164 330 C 212 334, 238 300, 284 286 C 330 272, 358 274, 402 248 C 446 222, 476 214, 516 190 C 552 168, 584 152, 614 134" fill="none" stroke="url(#chart-line)" stroke-width="3" stroke-linecap="round" filter="url(#chart-glow)"/>
  <line x1="24" x2="616" y1="158" y2="158" stroke="#34d399" stroke-width="1.4" stroke-dasharray="6 6"/>
  <rect x="520" y="140" width="96" height="22" rx="6" fill="#052e22"/>
  <text x="568" y="155" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="600" letter-spacing="1.2" font-family="Inter,sans-serif">TARGET</text>
  <line x1="24" x2="616" y1="352" y2="352" stroke="#f87171" stroke-width="1.4" stroke-dasharray="6 6"/>
  <rect x="520" y="334" width="96" height="22" rx="6" fill="#2a0d12"/>
  <text x="568" y="349" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="600" letter-spacing="1.2" font-family="Inter,sans-serif">STOP LOSS</text>
  <g filter="url(#chart-glow)">
    <circle cx="296" cy="326" r="15" fill="#0ea5e9" fill-opacity=".22"/>
    <circle cx="296" cy="326" r="7" fill="#38bdf8"/>
    <path d="M296 316 L304 306 L288 306 Z" fill="#38bdf8"/>
  </g>
  <rect x="250" y="336" width="92" height="24" rx="12" fill="#0b2b45"/>
  <text x="296" y="352" text-anchor="middle" fill="#bae6fd" font-size="11" font-weight="700" letter-spacing="1" font-family="Inter,sans-serif">BUY SIGNAL</text>
  <g filter="url(#chart-glow)">
    <circle cx="470" cy="150" r="15" fill="#34d399" fill-opacity=".2"/>
    <circle cx="470" cy="150" r="7" fill="#34d399"/>
    <path d="M470 160 L462 170 L478 170 Z" fill="#34d399"/>
  </g>
  <g transform="translate(36,30)">
    <rect width="132" height="28" rx="14" fill="#0b2237" stroke="#1d4f70"/>
    <circle cx="16" cy="14" r="4" fill="#38bdf8"/>
    <text x="28" y="18" fill="#bae6fd" font-size="11" font-weight="600" letter-spacing=".8" font-family="Inter,sans-serif">AI SIGNAL LIVE</text>
  </g>
</svg>`;

const radar = `
<svg viewBox="0 0 320 320" role="img" aria-label="AI analytics radar visual" style="width:100%;height:auto;display:block;max-width:420px;margin:0 auto">
  <defs>
    <radialGradient id="radar-core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity=".55"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <circle cx="160" cy="160" r="148" fill="url(#radar-core)" opacity=".5"/>
  ${[140, 108, 76, 44].map((r) => `<circle cx="160" cy="160" r="${r}" fill="none" stroke="#38bdf8" stroke-opacity=".18"/>`).join("")}
  <path d="M160 160 L 285 95 A 145 145 0 0 1 300 160 Z" fill="url(#radar-sweep)"/>
  <line x1="12" x2="308" y1="160" y2="160" stroke="#38bdf8" stroke-opacity=".12"/>
  <line x1="160" x2="160" y1="12" y2="308" stroke="#38bdf8" stroke-opacity=".12"/>
  ${[
    [110, 98, 5],
    [214, 128, 4],
    [196, 214, 6],
    [96, 196, 4],
    [242, 190, 3],
    [132, 122, 3],
  ]
    .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r * 3}" fill="#38bdf8" fill-opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#7dd3fc"/>`)
    .join("")}
  <circle cx="160" cy="160" r="9" fill="#38bdf8"/>
</svg>`;

const logo = await dataUri("/tmp/logo160.png");
const banner = await dataUri("/tmp/banner.jpg", "image/jpeg");
const icon = await dataUri("/tmp/logo160.png");

let html = await readFile("index.template.html", "utf8");
html = html
  .replaceAll("__LOGO__", logo)
  .replaceAll("__BANNER__", banner)
  .replaceAll("__ICON__", icon)
  .replaceAll("__CHART__", chart)
  .replaceAll("__RADAR__", radar);

if (html.includes("__")) {
  const leftover = [...html.matchAll(/__[A-Z_]+__/g)].map((m) => m[0]);
  throw new Error(`Unreplaced tokens: ${[...new Set(leftover)].join(", ")}`);
}

await writeFile("index.html", html, "utf8");
await writeFile("public/index.html", html, "utf8");
console.log(`index.html written (${(html.length / 1024).toFixed(0)} KB)`);
