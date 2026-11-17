// Checks the unslop pass: label colours, reading size, still hint, cards fit the viewport.
import { chromium } from "/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright-core/index.mjs";

const OUT = process.argv[2];
const BASE = process.argv[3] ?? "http://localhost:3000";
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }]) {
  for (const slug of ["quill-and-pigeon", "survue", "kairo", "forma"]) {
    const p = await b.newPage({ viewport: size });
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(`${BASE}/work/${slug}`);
    await p.waitForFunction(() => document.querySelector("[data-reel-loader]")?.hasAttribute("data-done"), null, { timeout: 90000 });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const cs = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el) : null; };
      const cards = [...document.querySelectorAll("[data-reel-card]")].map((c) => c.getBoundingClientRect());
      const worst = cards.reduce((m, c) => Math.max(m, c.height), 0);
      const clipped = cards.filter((c) => c.top < 0 || c.bottom > innerHeight).length;
      const hintSpan = document.querySelector("[data-case-reel] p[aria-hidden] span");
      return {
        listTitle: cs("[class*=listTitle]")?.color,
        noteLabel: cs("[class*=noteLabel]")?.color,
        num: cs("[class*=cardLabel] > :first-child")?.color,
        label: cs("[class*=cardLabel] > :last-child")?.color,
        meta: cs("[class*=meta]")?.color,
        body: cs("[class*=cardBody] p")?.fontSize + "/" + cs("[class*=cardBody] p")?.lineHeight,
        lead: cs("[class*=lead] p")?.fontSize,
        hintAnim: hintSpan ? getComputedStyle(hintSpan).animationName : "none",
        tallestCard: Math.round(worst), clipped, vh: innerHeight,
      };
    });
    console.log(size.width, slug, JSON.stringify(r), errors.length ? errors : "");
    if (size.width === 1440) {
      await p.screenshot({ path: `${OUT}/${slug}-intro.png` });
      await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight");
      await p.waitForTimeout(2500);
      await p.screenshot({ path: `${OUT}/${slug}-card.png` });
    }
    await p.close();
  }
}
await b.close();
