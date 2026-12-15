// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';
import { progressPseudoLocalize } from './progress-model.js';
// Spanish is an explicit import: the progress-bar texts in `es`.
import './locales/es.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function set(el: WarProgressBar, props: Record<string, unknown>) {
  Object.assign(el, props);
  await el.updateComplete;
}
const q = (el: WarProgressBar, s: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(s);
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const aria = (el: WarProgressBar, name: string) =>
  bar(el).getAttribute(`aria-${name}`);
const text = (el: WarProgressBar) => el.shadowRoot?.textContent ?? '';
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');
const key = async (el: WarProgressBar, name: string, shiftKey = false) => {
  bar(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true }),
  );
  await el.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const locale = async (el: WarProgressBar, lang: string) => {
  el.lang = lang;
  await new Promise((resolve) => setTimeout(resolve, 20));
  await el.updateComplete;
};

test('PROG-A09-F01 mirrors keyboard movement', async () => {
  const el = await mount({ interactive: true, value: 50 });
  el.dir = 'rtl';
  await new Promise((resolve) => setTimeout(resolve));
  await key(el, 'ArrowLeft');
  expect(el.value).toBe(51);
  expect(css()).toContain('inset-inline-start');
});

test('PROG-A09-F02 takes translated strings', async () => {
  const el = await mount({
    status: 'paused',
    messages: { progressBarPaused: 'Pausiert' },
  });
  expect(aria(el, 'valuetext')).toBe('Pausiert');
});

test('PROG-A09-F03 formats numbers by locale', async () => {
  const el = await mount({ value: 1500, max: 2000, valueFormat: 'value' });
  await locale(el, 'de-DE');
  expect(aria(el, 'valuetext')).toBe('1.500');
});

test('PROG-A09-F04 formats the finishing time', async () => {
  let now = 0;
  const el = await mount({ showEta: true, clock: () => now });
  now = 1000;
  await set(el, { value: 10 });
  expect(text(el)).toMatch(/Ends at \d{1,2}:\d\d/);
});

test('PROG-A09-F05 isolates direction of labels', async () => {
  const el = await mount({ heading: 'ملف report.pdf' });
  expect(q(el, '.heading bdi')?.textContent).toBe('ملف report.pdf');
});

test('PROG-A09-F06 honours the numbering system', async () => {
  const el = await mount({ value: 12 });
  await locale(el, 'en-u-nu-thai');
  expect(aria(el, 'valuetext')).toContain('๑๒');
});

test('PROG-A09-F07 picks plural forms', async () => {
  const el = await mount({ remainingItems: 1 });
  expect(text(el)).toContain('1 item left');
  await set(el, { remainingItems: 3 });
  expect(text(el)).toContain('3 items left');
});

test('PROG-A09-F08 switches locale at run time', async () => {
  const el = await mount({ status: 'paused' });
  await locale(el, 'es');
  expect(aria(el, 'valuetext')).toBe('En pausa');
});

test('PROG-A09-F09 formats currency', async () => {
  const el = await mount({
    value: 50,
    valueFormat: 'value',
    formatOptions: { style: 'currency', currency: 'USD' },
  });
  expect(aria(el, 'valuetext')).toBe('$50.00');
});

test('PROG-A09-F10 sorts the legend by locale', async () => {
  const el = await mount({
    legend: true,
    sortLegend: true,
    segments: [
      { value: 1, label: 'Zeta' },
      { value: 1, label: 'Árbol' },
    ],
  });
  expect(q(el, '.legend li')?.textContent).toContain('Árbol');
});

test('PROG-A09-F11 survives a pseudo locale', async () => {
  const long = progressPseudoLocalize('Step {current} of {total}');
  expect(long).toContain('{current}');
  const el = await mount({
    status: 'paused',
    messages: { progressBarPaused: progressPseudoLocalize('Paused') },
  });
  expect(aria(el, 'valuetext')).toContain('Páúséd');
});

test('PROG-A09-F12 can be vertical', async () => {
  const el = await mount({ orientation: 'vertical', interactive: true });
  expect(aria(el, 'orientation')).toBe('vertical');
  expect(css()).toContain('writing-mode: vertical-lr');
});
