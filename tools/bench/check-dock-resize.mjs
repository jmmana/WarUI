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

/** Moves the splitter between two rows once per frame and reads the costs. */
async function measure(page, count) {
  await page.setContent('<body style="margin:0"></body>');
  await page.addScriptTag({ content: await createBundle() });
  await page.evaluate(mount, count);
  const splitter = page
    .locator('war-dock-manager [role=separator][aria-orientation=horizontal]')
    .nth(1);
  await page.waitForFunction(() =>
    dock.shadowRoot.querySelector('.sash[aria-valuetext]'),
  );
  const box = await splitter.boundingBox();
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
  await page.evaluate(() => {
    window.frames_ = 0;
    const tick = () => {
      window.frames_ += 1;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const before = await read();
  const moves = 120;
  for (let i = 1; i <= moves; i++) {
    await page.mouse.move(x, y + Math.sin((i / moves) * Math.PI * 4) * 40);
    await page.evaluate(() => new Promise(requestAnimationFrame));
  }
  const after = await read();
  const frames = await page.evaluate(() => window.frames_);
  await page.mouse.up();
  const spent = (name) => (after[name] - before[name]) * 1000;
  return {
    panes: count,
    fps: frames / (after.Timestamp - before.Timestamp),
    layout: (spent('LayoutDuration') + spent('RecalcStyleDuration')) / moves,
    script: spent('ScriptDuration') / moves,
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
const forty = await measure(page, 40);
const hundred = await measure(page, 100);
await browser.close();
for (const run of [forty, hundred])
  console.log(
    `${run.panes} panes: ${run.fps.toFixed(1)} fps, layout and style ${run.layout.toFixed(2)} ms per frame, script ${run.script.toFixed(2)} ms per frame`,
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
