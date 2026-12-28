// Drags a splitter of a real war-dock-manager in Chromium and fails when the
// frame rate or the layout time misses the budget (DOCK-A02-F25).
// Usage, after the packages are built: node tools/bench/check-dock-resize.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { build } from 'esbuild';

const config = JSON.parse(
  readFileSync(new URL('./dock-resize-budget.json', import.meta.url)),
);
const root = fileURLToPath(new URL('../../', import.meta.url));

const MOVES = 120;

/** One minified script with the built component and its lazy code. */
async function createBundle() {
  const result = await build({
    stdin: {
      contents:
        "import './packages/components/dist/components/dock-manager/war-dock-manager.js';",
      resolveDir: root,
    },
    bundle: true,
    minify: true,
    format: 'iife',
    write: false,
    logLevel: 'error',
  });
  return result.outputFiles[0].text;
}

/** A dock of `count` panes, eight or ten in a row, in live mode. */
function mount(count) {
  const columns = count > 40 ? 10 : 8;
  const rows = Math.ceil(count / columns);
  const share = (n) => Array.from({ length: n }, () => 1 / n);
  const split = (id, orientation, children) => ({
    type: 'split',
    id,
    orientation,
    sizes: share(children.length),
    children,
  });
  const dock = document.createElement('war-dock-manager');
  dock.style.width = '1600px';
  dock.style.setProperty('--war-dock-height', '900px');
  const pane = (id) => {
    const text = document.createElement('p');
    text.slot = `${id}p`;
    text.textContent = `Pane ${id}`;
    dock.append(text);
    return {
      type: 'tabs',
      id,
      activePaneId: `${id}p`,
      panes: [{ id: `${id}p`, kind: 'tool', title: id }],
    };
  };
  const lines = Array.from({ length: rows }, (_, row) =>
    split(
      `row${row}`,
      'horizontal',
      Array.from({ length: columns }, (_, i) => pane(`g${row}-${i}`)),
    ),
  );
  dock.layout = { root: split('root', 'vertical', lines) };
  document.body.replaceChildren(dock);
  window.dock = dock;
}

/** Counts animation frames from now on in `window.frames_`. */
function countFrames() {
  window.frames_ = 0;
  const tick = () => {
    window.frames_ += 1;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Frames per second of the page while nothing moves, to compare a shared machine. */
async function measureIdle(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        const tick = (now) => {
          frames += 1;
          if (now - start < 2000) requestAnimationFrame(tick);
          else resolve((frames * 1000) / (now - start));
        };
        requestAnimationFrame(tick);
      }),
  );
}

/** Drags up and down once per frame; returns the places the splitter took. */
async function drag(page, splitter, x, y) {
  const tops = new Set();
  for (let i = 1; i <= MOVES; i++) {
    await page.mouse.move(x, y + Math.sin((i / MOVES) * Math.PI * 4) * 40);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    if (i % 15 === 0) tops.add(Math.round((await splitter.boundingBox()).y));
  }
  return tops;
}

/** Moves the splitter between two rows once per frame and reads the costs. */
async function measure(browser, script, count) {
  const page = await browser.newPage({
    viewport: { width: 1700, height: 1000 },
  });
  await page.setContent('<body style="margin:0"></body>');
  await page.addScriptTag({ content: script });
  await page.evaluate(mount, count);
  const splitter = page
    .locator('war-dock-manager [role=separator][aria-orientation=horizontal]')
    .nth(1);
  await page.waitForFunction(() =>
    dock.shadowRoot.querySelector('.sash[aria-valuetext]'),
  );
  const box = await splitter.boundingBox();
  const idle = await measureIdle(page);
  const x = box.x + 40;
  const y = box.y + box.height / 2;
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  const read = async () =>
    Object.fromEntries(
      (await session.send('Performance.getMetrics')).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.evaluate(countFrames);
  const before = await read();
  const tops = await drag(page, splitter, x, y);
  const after = await read();
  const frames = await page.evaluate(() => window.frames_);
  await page.mouse.up();
  const spent = (name) => (after[name] - before[name]) * 1000;
  await page.close();
  if (tops.size < 3)
    throw new Error(`${count} panes: the splitter did not move`);
  return {
    panes: count,
    idle,
    fps: frames / (after.Timestamp - before.Timestamp),
    layout: (spent('LayoutDuration') + spent('RecalcStyleDuration')) / MOVES,
    script: spent('ScriptDuration') / MOVES,
  };
}

const browser = await chromium.launch();
const script = await createBundle();
const forty = await measure(browser, script, 40);
const hundred = await measure(browser, script, 100);
await browser.close();
for (const run of [forty, hundred])
  console.log(
    `${run.panes} panes: ${run.fps.toFixed(1)} fps (idle ${run.idle.toFixed(1)}), layout and style ${run.layout.toFixed(2)} ms per frame, script ${run.script.toFixed(2)} ms per frame`,
  );
const results = { 'fps-40': forty.fps, 'layout-ms-100': hundred.layout };
const failed = Object.entries(config.budgets).filter(([id, budget]) => {
  const slack = 1 + config.tolerance;
  return id.startsWith('fps')
    ? results[id] * slack < budget
    : results[id] > budget * slack;
});
for (const [id, budget] of failed)
  console.error(`${id}: ${results[id].toFixed(2)} misses ${budget}`);
process.exit(failed.length ? 1 : 0);
