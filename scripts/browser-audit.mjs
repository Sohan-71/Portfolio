/**
 * Headless browser audit for the portfolio.
 * Usage: node scripts/browser-audit.mjs [baseUrl]
 */
import puppeteer from "puppeteer-core";
import { accessSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3100";
const CHROME_PATHS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.CHROME_PATH,
].filter(Boolean);

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844, isMobile: true },
];

const PAGES = ["/"];

function findChrome() {
  for (const p of CHROME_PATHS) {
    try {
      accessSync(p);
      return p;
    } catch {}
  }
  throw new Error("Chrome not found — set CHROME_PATH env var");
}

const results = [];

async function auditPage(browser, path, viewport) {
  const page = await browser.newPage();
  await page.setViewport({
    width: viewport.width,
    height: viewport.height,
    isMobile: Boolean(viewport.isMobile),
    hasTouch: Boolean(viewport.isMobile),
  });

  const consoleErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text().slice(0, 200));
  });
  page.on("pageerror", (err) => consoleErrors.push(`PAGEERROR: ${String(err).slice(0, 200)}`));
  page.on("requestfailed", (req) =>
    failedRequests.push(`${req.failure()?.errorText ?? "?"} ${req.url().slice(0, 120)}`),
  );
  page.on("response", (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url().slice(0, 120)}`);
  });

  // domcontentloaded + fixed settle: external CDN requests can hang and
  // starve networkidle2; response listeners still catch 404s.
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));

  // Horizontal overflow check
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const bad = [];
    const vw = doc.clientWidth;
    const isOffscreenByDesign = (el) => {
      const cls = String(el.className ?? "");
      if (cls.includes("skip")) return true;
      const pos = getComputedStyle(el).position;
      return pos === "fixed" && el.getBoundingClientRect().right < 0;
    };
    if (doc.scrollWidth > vw + 1) {
      for (const el of document.querySelectorAll("*")) {
        if (isOffscreenByDesign(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > vw + 8 || r.left < -8) && r.height > 8) {
          const cls = (el.className && String(el.className).slice(0, 60)) || el.tagName;
          bad.push(`${el.tagName}.${cls} right=${Math.round(r.right)}`);
          if (bad.length >= 5) break;
        }
      }
      // Text-level check: catch unclipped text that pokes out of narrow boxes
      const range = document.createRange();
      for (const el of document.querySelectorAll("h1, h2, h3, p, span, a, button")) {
        if (isOffscreenByDesign(el) || !el.firstChild) continue;
        range.selectNodeContents(el);
        for (const r of range.getClientRects()) {
          if (r.width > 0 && r.right > vw + 2) {
            bad.push(
              `text "${(el.textContent ?? "").trim().slice(0, 40)}" right=${Math.round(r.right)}`,
            );
            break;
          }
        }
        if (bad.length >= 8) break;
      }
    }
    return { scrollW: doc.scrollWidth, clientW: vw, elements: bad };
  });

  // Broken images
  const brokenImages = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img"))
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.src.slice(0, 120)),
  );

  const label = `${viewport.name} ${path}`;
  results.push({ label, consoleErrors, failedRequests, overflow, brokenImages });

  // Extra interaction checks on desktop home only
  if (viewport.name === "desktop" && path === "/") {
    // Contact links: the cinematic redesign uses plain mailto/social links
    const links = await page.evaluate(() => ({
      mailto: !!document.querySelector('a[href^="mailto:sohanb2701@gmail.com"]'),
      github: !!document.querySelector('a[href*="github.com/Sohan-71"]'),
      linkedin: !!document.querySelector('a[href*="linkedin.com/in/sohan-bhattacharya"]'),
      navLinks: document.querySelectorAll('nav a[href^="#"]').length,
    }));
    results.push({ label: "contact: mailto link", ok: links.mailto });
    results.push({ label: "contact: github link", ok: links.github });
    results.push({ label: "contact: linkedin link", ok: links.linkedin });
    results.push({ label: "nav: anchor links", ok: links.navLinks >= 6, count: links.navLinks });
  }

  // Scene stage: artwork layer present, all key sections rendered
  if (viewport.name === "desktop" && path === "/") {
    const scene = await page.evaluate(() => ({
      stage: !!document.querySelector(".scene-stage"),
      art: !!document.querySelector(".scene-art"),
      cityLights: document.querySelectorAll(".scene-layer span").length,
      sections: ["home", "about", "projects", "skills", "journey", "contact"]
        .map((id) => ({ id, ok: !!document.getElementById(id) })),
      constellationNodes: document.querySelectorAll("#skills button[aria-label]").length,
      timelineItems: document.querySelectorAll(".journey-item").length,
      projectRows: document.querySelectorAll("#projects article button").length,
    }));
    results.push({ label: "scene: stage + artwork mounted", ok: scene.stage && scene.art });
    results.push({ label: "scene: city lights present", ok: scene.cityLights >= 12, count: scene.cityLights });
    for (const s of scene.sections) {
      results.push({ label: `section: #${s.id}`, ok: s.ok });
    }
    results.push({ label: "skills: constellation nodes", ok: scene.constellationNodes >= 12, count: scene.constellationNodes });
    results.push({ label: "journey: milestones", ok: scene.timelineItems >= 7, count: scene.timelineItems });
    results.push({ label: "projects: expandable rows", ok: scene.projectRows >= 3, count: scene.projectRows });

    // Expand the first project row and verify the detail view animates in
    try {
      await page.click("#projects article button");
      await new Promise((r) => setTimeout(r, 900));
      const detail = await page.evaluate(() => {
        const article = document.querySelector("#projects article");
        return article ? article.textContent.includes("Problem") && article.textContent.includes("What I learned") : false;
      });
      results.push({ label: "projects: detail expands", ok: detail });
    } catch (e) {
      results.push({ label: "projects: detail expands", ok: false, error: String(e).slice(0, 100) });
    }
  }

  await page.close();
}

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
});

for (const vp of VIEWPORTS) {
  for (const p of PAGES) {
    await auditPage(browser, p, vp);
  }
}

await browser.close();

let failures = 0;
for (const r of results) {
  if (r.ok === false) failures++;
  const problems = [
    ...(r.consoleErrors ?? []),
    ...(r.failedRequests ?? []),
    ...(r.brokenImages ?? []),
    ...((r.overflow?.elements ?? []).length ? r.overflow.elements : []),
  ];
  const flag =
    r.ok === true
      ? "PASS"
      : r.ok === false
        ? "FAIL"
        : problems.length === 0
          ? "OK"
          : "ISSUES";
  console.log(`[${flag}] ${r.label}`);
  for (const p of problems) console.log(`   - ${p}`);
  if (r.ok === false && r.error) console.log(`   - ${r.error}`);
  if (r.count !== undefined) console.log(`   (chips: ${r.count})`);
}
console.log(failures === 0 ? "\nAUDIT CLEAN" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
