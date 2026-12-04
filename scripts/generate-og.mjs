/**
 * Generates public/og-image.png (1200x630) for link previews.
 * Run once: node scripts/generate-og.mjs
 */
import puppeteer from "puppeteer-core";
import { accessSync } from "node:fs";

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

const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: #22223b; color: #F2E9E4;
    font-family: Arial, Helvetica, sans-serif;
    display: flex; align-items: center;
  }
  .frame {
    position: absolute; inset: 28px;
    border: 1px solid rgba(242,233,228,0.16);
    border-radius: 24px;
  }
  .glow {
    position: absolute; width: 720px; height: 720px; border-radius: 50%;
    background: radial-gradient(circle, rgba(201,173,167,0.16), transparent 65%);
    top: -180px; right: -140px;
  }
  .inner { padding: 0 90px; }
  .eyebrow {
    font-size: 16px; letter-spacing: 0.3em; text-transform: uppercase;
    color: #C9ADA7; margin-bottom: 22px;
  }
  .name { font-size: 66px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.1; }
  .rule { width: 72px; height: 2px; background: #C9ADA7; margin: 28px 0; }
  .tagline { font-size: 27px; color: rgba(242,233,228,0.78); font-style: italic; line-height: 1.4; }
  .stack {
    margin-top: 40px; font-size: 15px; letter-spacing: 0.24em;
    text-transform: uppercase; color: rgba(242,233,228,0.45);
  }
</style></head>
<body>
  <div class="glow"></div>
  <div class="frame"></div>
  <div class="inner">
    <div class="eyebrow">CSE Student · Developer · Experimenter</div>
    <div class="name">Sohan Bhattacharya</div>
    <div class="rule"></div>
    <div class="tagline">I build things. Then I figure out how they work.</div>
    <div class="stack">Python &middot; FastAPI &middot; AI / ML &middot; Web</div>
  </div>
</body>
</html>`;

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: "public/og-image.png" });
await browser.close();
console.log("og-image.png generated");
