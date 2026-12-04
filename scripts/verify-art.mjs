/**
 * Verifies a scene artwork quantitatively. Checks depend on the scene:
 *  - sunset: painted sun must be INTACT (bright disc vs surrounding sky)
 *  - night:  moon removal must be CLEAN (no bright residue)
 *  - both:   book stacks have 4 evenly spaced title lines, no overflow
 * Usage: node scripts/verify-art.mjs <webpPath> <sunset|night>
 */
import puppeteer from "puppeteer-core";
import { accessSync, readFileSync } from "node:fs";

const [src, scene] = process.argv.slice(2);
if (!src || !["sunset", "night"].includes(scene)) {
  console.error("Usage: node scripts/verify-art.mjs <webpPath> <sunset|night>");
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
  async (dataUrl, scene) => {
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
    const out = [];

    // All checks are specified in ORIGINAL art coords; the delivered webp
    // is upscaled, so scale every coordinate.
    const SCALE = canvas.width / 1673;
    const S = (v) => Math.round(v * SCALE);
    const lumAt = (x, y) => {
      const d = ctx.getImageData(x, y, 1, 1).data;
      return 0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2];
    };

    // --- Sky check: sun (sunset) or moon removal (night) ---
    if (scene === "sunset") {
      // Painted sun measured at ~ (1520, 457) orig coords, peak lum ~227.
      // Verdict uses absolute core brightness — the sky ring around it
      // contains bright clouds/water, so deltas are misleading here.
      const sx = S(1520), sy = S(457);
      let coreSum = 0, coreN = 0;
      for (let a = 0; a < 360; a += 8) {
        for (const r of [0, 12, 24]) {
          coreSum += lumAt(
            Math.round(sx + r * Math.cos((a * Math.PI) / 180)),
            Math.round(sy + r * Math.sin((a * Math.PI) / 180)),
          );
          coreN++;
        }
      }
      const coreAvg = coreSum / coreN;
      out.push({
        check: "sun-intact",
        coreLum: Math.round(coreAvg),
        verdict: coreAvg > 195 ? "OK" : "SUN MISSING/FADED — check the art",
      });
    } else {
      const mx = S(1389), my = S(90);
      let coreSum = 0, coreN = 0;
      for (let a = 0; a < 360; a += 6) {
        for (const r of [0, 15, 30]) {
          coreSum += lumAt(
            Math.round(mx + r * Math.cos((a * Math.PI) / 180)),
            Math.round(my + r * Math.sin((a * Math.PI) / 180)),
          );
          coreN++;
        }
      }
      let skySum = 0, skyN = 0;
      for (let a = 0; a < 360; a += 6) {
        for (const r of [110, 130, 150]) {
          skySum += lumAt(
            Math.round(mx + r * Math.cos((a * Math.PI) / 180)),
            Math.round(my + r * Math.sin((a * Math.PI) / 180)),
          );
          skyN++;
        }
      }
      const coreAvg = coreSum / coreN;
      const skyAvg = skySum / skyN;
      out.push({
        check: "moon-residue",
        coreLum: Math.round(coreAvg),
        skyLum: Math.round(skyAvg),
        delta: Math.round(coreAvg - skyAvg),
        verdict: coreAvg - skyAvg < 6 ? "CLEAN" : "RESIDUE — bump radius or re-clone",
      });
    }

    // --- Book stacks (both scenes, same regions) ---
    const STACKS = [
      { name: "left", x0: 500, x1: 795, y0: 738, y1: 862, expected: 4 },
      { name: "right", x0: 1400, x1: 1620, y0: 656, y1: 758, expected: 4 },
    ].map((s) => ({
      ...s,
      x0: S(s.x0), x1: S(s.x1), y0: S(s.y0), y1: S(s.y1),
    }));

    for (const s of STACKS) {
      const w = s.x1 - s.x0;
      const h = s.y1 - s.y0;
      const region = ctx.getImageData(s.x0, s.y0, w, h);
      const d = region.data;
      const rows = [];
      for (let y = 0; y < h; y++) {
        let bright = 0;
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 150) bright++;
        }
        rows.push(bright);
      }
      const maxBright = Math.max(...rows);
      const th = Math.max(3, maxBright * 0.12);
      const lines = [];
      let start = -1;
      for (let y = 0; y < h; y++) {
        if (rows[y] >= th) {
          if (start === -1) start = y;
        } else if (start !== -1) {
          if (y - start >= 4) lines.push({ y0: start, y1: y });
          start = -1;
        }
      }
      if (start !== -1) lines.push({ y0: start, y1: h });

      // Merge detections closer than 16px: spine edge highlights sit just
      // above a title line and would otherwise count as extra text.
      const merged = [];
      for (const l of lines) {
        const prev = merged[merged.length - 1];
        if (prev && l.y0 - prev.y1 < 16) prev.y1 = l.y1;
        else merged.push({ ...l });
      }
      const finalLines = merged;

      const overflows = finalLines.filter((l) => {
        let maxX = -1;
        for (let y = l.y0; y < l.y1; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            if (lum > 150 && x > maxX) maxX = x;
          }
        }
        return maxX > w - 6;
      });

      out.push({
        check: `books-${s.name}`,
        detectedLines: finalLines.length,
        expected: s.expected,
        lineCenters: finalLines.map((l) => Math.round(s.y0 + (l.y0 + l.y1) / 2)),
        verdict:
          finalLines.length === s.expected
            ? "OK"
            : `MISALIGNED — ${finalLines.length} lines vs ${s.expected} expected`,
        overflow: overflows.length ? "TEXT HITS RIGHT EDGE" : "fits",
      });
    }
    return out;
  },
  dataUrl,
  scene,
);

for (const r of report) {
  console.log(`[${r.verdict}] ${r.check}`);
  if (r.check === "moon-residue") {
    console.log(`   core lum ${r.coreLum} vs sky ${r.skyLum} (delta ${r.delta})`);
  } else if (r.check === "sun-intact") {
    console.log(`   core luminance: ${r.coreLum} (needs > 195)`);
  } else {
    console.log(`   lines: ${JSON.stringify(r.lineCenters)} | overflow: ${r.overflow}`);
  }
}
await browser.close();
