/**
 * Probes the sunset art to locate the painted sun and the book stacks.
 * Usage: node scripts/probe-sunset.mjs <webpPath>
 */
import puppeteer from "puppeteer-core";
import { accessSync, readFileSync } from "node:fs";

const [src] = process.argv.slice(2);
const CHROME_PATHS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  process.env.CHROME_PATH,
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_PATHS) {
    try { accessSync(p); return p; } catch {}
  }
  throw new Error("Chrome not found");
}

const dataUrl = `data:image/webp;base64,${readFileSync(src).toString("base64")}`;
const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setContent("<canvas id='c'></canvas>");

const report = await page.evaluate(
  async (dataUrl) => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
    const canvas = document.getElementById("c");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const W = canvas.width, H = canvas.height;

    // Full-image luminance map at 4px sampling
    const step = 4;
    const lum = (x, y) => {
      const d = ctx.getImageData(x, y, 1, 1).data;
      return 0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2];
    };

    // 1) Find the BRIGHTEST disc in the right half (the sun)
    let best = { lum: 0, x: 0, y: 0 };
    for (let y = Math.round(H * 0.25); y < H * 0.65; y += step) {
      for (let x = Math.round(W * 0.7); x < W; x += step) {
        const l = lum(x, y);
        if (l > best.lum) best = { lum: l, x, y };
      }
    }
    // Sun center = centroid of pixels within 25 lum of the peak nearby
    let sx = 0, sy = 0, n = 0;
    const th = best.lum - 25;
    for (let y = best.y - 150; y <= best.y + 150; y += 2) {
      for (let x = best.x - 150; x <= best.x + 150; x += 2) {
        if (lum(x, y) > th) { sx += x; sy += y; n++; }
      }
    }
    const sun = {
      x: Math.round(sx / n),
      y: Math.round(sy / n),
      originalCoords: { x: Math.round(sx / n / (W / 1673)), y: Math.round(sy / n / (H / 940)) },
      peakLum: Math.round(best.lum),
      coreSamples: n,
    };

    // 2) Book stacks — webp-scaled regions (original coords x1.5):
    //    left  orig(528..782, 738..862) -> webp(792..1173, 1107..1293)
    //    right orig(1410..1612, 656..758) -> webp(2115..2418, 984..1137)
    const bands = [];
    for (const [x0, x1, label] of [[792, 1173, "left"], [2115, 2418, "right"]]) {
      const rowHits = [];
      for (let y = 950; y < 1350; y += 2) {
        let c = 0;
        for (let x = x0; x < x1; x += 3) {
          const l = lum(x, y);
          if (l > 140 && l < 235) c++;
        }
        rowHits.push({ y, c });
      }
      const maxC = Math.max(...rowHits.map((r) => r.c));
      const th = Math.max(8, maxC * 0.25);
      const lines = [];
      let start = -1;
      for (const { y, c } of rowHits) {
        if (c >= th) { if (start === -1) start = y; }
        else if (start !== -1) { if (y - start >= 8) lines.push([start, y]); start = -1; }
      }
      if (start !== -1) lines.push([start, 900]);
      bands.push({ stack: label, maxRowHits: maxC, lineBands: lines });
    }
    return { sun, bands, image: { w: W, h: H } };
  },
  dataUrl,
);

console.log("image:", JSON.stringify(report.image));
console.log("painted sun:", JSON.stringify(report.sun));
for (const b of report.bands) {
  console.log(`${b.stack} stack candidate bands:`, JSON.stringify(b.lineBands), "(maxRowHits:", b.maxRowHits + ")");
}
await browser.close();
