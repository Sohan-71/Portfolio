/**
 * Converts the source artwork PNG into an optimized WebP background
 * using headless Chrome's canvas encoder (upscales if needed).
 * Usage: node scripts/convert-art.mjs <srcPng> <outWebp> [targetWidth]
 */
import puppeteer from "puppeteer-core";
import { accessSync, readFileSync, writeFileSync } from "node:fs";

const [src, out, widthArg] = process.argv.slice(2);
if (!src || !out) {
  console.error("Usage: node scripts/convert-art.mjs <srcPng> <outWebp> [targetWidth]");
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

const targetWidth = Number(widthArg ?? 2508);
const dataUrl = `data:image/png;base64,${readFileSync(src).toString("base64")}`;

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const page = await browser.newPage();
await page.setContent("<canvas id='c'></canvas>");
const result = await page.evaluate(
  async (dataUrl, targetWidth) => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("image decode failed"));
      img.src = dataUrl;
    });
    const scale = Math.min(2, Math.max(1, targetWidth / img.naturalWidth));
    const canvas = document.getElementById("c");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.82));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let i = 0; i < buf.length; i += 0x8000) {
      binary += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    }
    return { base64: btoa(binary), w: canvas.width, h: canvas.height };
  },
  dataUrl,
  targetWidth,
);

writeFileSync(out, Buffer.from(result.base64, "base64"));
console.log(`wrote ${out} (${result.w}x${result.h})`);
await browser.close();
