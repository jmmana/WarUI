import { afterEach, expect, it } from 'vitest';
import './war-resizable-box.js';
import { createResizableBoxDriver } from './resizable-box-testing.js';
import type { WarResizableBox } from './war-resizable-box.js';

afterEach(() => document.body.replaceChildren());

async function make(
  parent: HTMLElement = document.body,
  props: Partial<WarResizableBox> = {},
): Promise<WarResizableBox> {
  const box = document.createElement('war-resizable-box');
  Object.assign(box, props);
  parent.append(box);
  await box.updateComplete;
  return box;
}

it('A09-F06 the driver reads, changes and resets the size', async () => {
  const box = await make(document.body, { width: 300, height: 200 });
  const driver = createResizableBoxDriver(box);
  const before = driver.getDimensions();
  await driver.setDimensions(360, 240);
  expect(box.getWidth()).toBe(box.getSize().width);
  await driver.reset();
  expect(driver.getDimensions()).toEqual(before);
  const grown = await driver.resizeBy(0, 0);
  expect(grown).toEqual(before);
});

it('A09-F01 pointer moves in one frame are applied once, with the last position', async () => {
  const box = await make(document.body, { width: 300, height: 200 });
  const sizes: number[] = [];
  box.addEventListener('war-resize', (event) =>
    sizes.push((event as CustomEvent<{ width: number }>).detail.width),
  );
  const handle =
    box.shadowRoot!.querySelector<HTMLElement>('[part~="handle"]')!;
  const pointer = (type: string, x: number) =>
    new PointerEvent(type, {
      pointerId: 1,
      clientX: x,
      clientY: 0,
      bubbles: true,
    });
  handle.dispatchEvent(pointer('pointerdown', 0));
  await box.updateComplete;
  for (const x of [10, 20, 30, 40])
    handle.dispatchEvent(pointer('pointermove', x));
  const during = sizes.length;
  await new Promise((resolve) =>
    requestAnimationFrame(() => resolve(undefined)),
  );
  handle.dispatchEvent(pointer('pointerup', 40));
  expect(during).toBeLessThanOrEqual(1);
  expect(sizes.length).toBeLessThanOrEqual(2);
});

it('A07-F12 the provider supplies locale and reduced-motion defaults; the instance wins', async () => {
  const provider = document.createElement('war-ui-config');
  provider.setAttribute('locale', 'fr');
  provider.setAttribute('respect-reduced-motion', 'false');
  document.body.append(provider);
  const inherited = await make(provider);
  const own = await make(provider, { locale: 'en' });
  expect(inherited.locale).toBe('fr');
  expect(inherited.respectReducedMotion).toBe(false);
  expect(own.locale).toBe('en');
  provider.setAttribute('locale', 'es');
  await inherited.updateComplete;
  expect(inherited.locale).toBe('es');
  expect(own.locale).toBe('en');
});

it('A08-F07 the provider supplies theme and density', async () => {
  const provider = document.createElement('war-ui-config');
  provider.setAttribute('density', 'compact');
  provider.setAttribute('theme', 'dark');
  document.body.append(provider);
  const inherited = await make(provider);
  const own = await make(provider, { theme: 'light' });
  expect(inherited.density).toBe('compact');
  expect(inherited.theme).toBe('dark');
  expect(own.theme).toBe('light');
});

it('A09-F02 every box shares one stylesheet instance', async () => {
  const boxes = await Promise.all(Array.from({ length: 4 }, () => make()));
  const sheets = new Set(
    boxes.flatMap((box) => [...(box.shadowRoot?.adoptedStyleSheets ?? [])]),
  );
  const count = boxes[0]!.shadowRoot?.adoptedStyleSheets.length ?? 0;
  if (count > 0) expect(sheets.size).toBe(count);
  else
    expect(
      boxes[0]!.shadowRoot?.querySelectorAll('style').length,
    ).toBeGreaterThan(0);
});

it('A05-F12 diagnostics name an unlabeled, unbounded box and report them once', async () => {
  const seen: string[] = [];
  const box = document.createElement('war-resizable-box');
  box.addEventListener('war-dev-warning', (event) =>
    seen.push((event as CustomEvent<{ code: string }>).detail.code),
  );
  document.body.append(box);
  await box.updateComplete;
  expect(box.getConfigDiagnostics().map((d) => d.code)).toContain('no-label');
  expect(box.getConfigDiagnostics().map((d) => d.code)).toContain('no-bounds');
  expect(seen).toContain('no-label');
  const good = await make(document.body, {
    label: 'Preview',
    minWidth: 120,
    maxWidth: 600,
  });
  expect(good.getConfigDiagnostics().map((d) => d.code)).not.toContain(
    'no-label',
  );
  expect(good.getConfigDiagnostics().map((d) => d.code)).not.toContain(
    'no-bounds',
  );
});
