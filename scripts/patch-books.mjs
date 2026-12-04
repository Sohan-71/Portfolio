/**
 * Sunset-art book fixer — same proven approach as patch-night.mjs:
 * full-repaint both stacks (per-row sampled fill keeps painterly grain),
 * then draw even-band story-book titles fitted to each spine.
 * Usage: node scripts/patch-books.mjs <srcPng> <outPng>
 */
import puppeteer from "puppeteer-core";
import { accessSync, readFileSync, writeFileSync } from "node:fs";

const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error("Usage: node scripts/patch-books.mjs <srcPng> <outPng>");
  process.exit(1);
}

const CHROME_PATHS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.CHROME_PATH,
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_PATHS) {
    try {
      accessSync(p);
      return p;
    } catch {}
  }
  throw new Error("Chrome not found — set CHROME_PATH env var");
}

/** Book stacks in ORIGINAL sunset coords (1673x940) — same layout as night art. */
const STACKS = [
  {
    name: "left",
    x0: 500, x1: 795, y0: 738, y1: 862,
    titles: ["The Alchemist", "The Little Prince", "Ikigai", "Man's Search for Meaning"],
  },
  {
    name: "right",
    x0: 1400, x1: 1620, y0: 656, y1: 758,
    titles: ["Atomic Habits", "Sapiens", "The Kite Runner", "1984"],
  },
];

const dataUrl = `data:image/png;base64,${readFileSync(src).toString("base64")}`;

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setContent("<canvas id='c'></canvas>");

const result = await page.evaluate(
  async (dataUrl, STACKS) => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("decode failed"));
      img.src = dataUrl;
    });
    const canvas = document.getElementById("c");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const report = [];

    for (const stack of STACKS) {
      const { x0, x1, y0, y1, titles } = stack;
      const w = x1 - x0;
      const h = y1 - y0;

      // Full repaint of the region: per-row fill sampled from the spine's
      // left margin keeps the grain and shading of the dusk-lit spines.
      const region = ctx.getImageData(x0, y0, w, h);
      const d = region.data;
      for (let y = 0; y < h; y++) {
        let fr = 0, fg = 0, fb = 0, fn = 0;
        for (let x = 2; x <= 10; x++) {
          const i = (y * w + x) * 4;
          fr += d[i]; fg += d[i + 1]; fb += d[i + 2]; fn++;
        }
        ctx.fillStyle = `rgb(${Math.round(fr / fn)},${Math.round(fg / fn)},${Math.round(fb / fn)})`;
        ctx.fillRect(x0, y0 + y, w, 1);
      }

      // Ink: warm ivory, matching the sunset art's lit lettering
      ctx.fillStyle = "rgba(240, 230, 216, 0.92)";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";

      const bandH = h / titles.length;
      titles.forEach((title, idx) => {
        const cy = y0 + bandH * idx + bandH / 2 + 1;
        let fontSize = Math.round(bandH * 0.6);
        const maxW = w - 28;
        do {
          ctx.font = `${fontSize}px Georgia, 'Times New Roman', serif`;
          if (ctx.measureText(title).width <= maxW) break;
          fontSize -= 1;
        } while (fontSize > 9);
        ctx.fillText(title, x0 + 12, cy);
      });

      report.push(`${stack.name} stack repainted: ${titles.join(", ")}`);
    }

    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let i = 0; i < buf.length; i += 0x8000) {
      binary += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    }
    return { base64: btoa(binary), report };
  },
  dataUrl,
  STACKS,
);

writeFileSync(out, Buffer.from(result.base64, "base64"));
for (const r of result.report) console.log(r);
console.log(`patched -> ${out}`);
await browser.close();
