// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarProgressBar, s: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(s);
const all = (el: WarProgressBar, s: string) => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const aria = (el: WarProgressBar, name: string) =>
  bar(el).getAttribute(`aria-${name}`);
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A04-F01 has sizes', async () => {
  const el = await mount({ size: 'lg' });
  expect(el.getAttribute('size')).toBe('lg');
  expect(css()).toContain(":host([size='sm']) .track");
});

test('PROG-A04-F02 draws a ring', async () => {
  const el = await mount({ shape: 'circle', value: 50 });
  const [filled, total] = (
    q(el, '.arc')?.getAttribute('stroke-dasharray') ?? ''
  )
    .split(' ')
    .map(Number);
  expect(filled! / total!).toBeCloseTo(0.5);
  expect(aria(el, 'valuenow')).toBe('50');
});

test('PROG-A04-F03 draws a half gauge', async () => {
  const el = await mount({ shape: 'semicircle', value: 25 });
  expect(q(el, 'svg')?.getAttribute('viewBox')).toBe('0 0 100 56');
});

test('PROG-A04-F04 stripes and animates', async () => {
  const el = await mount({ striped: true, animated: true });
  expect(el.hasAttribute('animated')).toBe(true);
  expect(css()).toContain(':host([striped][animated]) .fill');
});

test('PROG-A04-F05 fills with a colour or gradient', async () => {
  const el = await mount({ color: 'warning', gradient: true });
  expect(q(el, '.fill')?.style.getPropertyValue('background-color')).toBe(
    'var(--war-color-warning)',
  );
  expect(el.hasAttribute('gradient')).toBe(true);
});

test('PROG-A04-F06 fills blocks', async () => {
  const el = await mount({ shape: 'blocks', blocks: 5, value: 60 });
  expect(all(el, '.cell')).toHaveLength(5);
  expect(all(el, '.cell[data-filled]')).toHaveLength(3);
});

test('PROG-A04-F07 draws a stepper', async () => {
  const el = await mount({
    steps: [
      { value: 1, label: 'A' },
      { value: 1, label: 'B' },
    ],
    currentStep: 2,
  });
  expect(all(el, '.steps li')).toHaveLength(2);
});

test('PROG-A04-F08 offers indeterminate styles', async () => {
  const el = await mount({ indeterminate: true, indeterminateStyle: 'pulse' });
  expect(el.getAttribute('indeterminate-style')).toBe('pulse');
  expect(css()).toContain("[indeterminate-style='stripes']");
});

test('PROG-A04-F09 pins a thin top loader', async () => {
  const el = await mount({ shape: 'top' });
  expect(el.getAttribute('shape')).toBe('top');
  expect(css()).toMatch(/\[shape='top'\]\)\s*\{\s*position: fixed/);
});

test('PROG-A04-F10 shimmers while waiting', async () => {
  const el = await mount({ shimmer: true });
  expect(el.hasAttribute('shimmer')).toBe(true);
  expect(css()).toContain('@keyframes shimmer');
});

test('PROG-A04-F11 textures parts', async () => {
  const el = await mount({ pattern: true, segments: [{ value: 1 }] });
  expect(el.hasAttribute('pattern')).toBe(true);
  expect(css()).toContain('radial-gradient');
});

test('PROG-A04-F12 sizes to its container', () => {
  expect(css()).toContain('container-type: inline-size');
  expect(css()).toContain('@container');
});
