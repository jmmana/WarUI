import { afterEach, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/button/BUTT-A{08,09,10,11,12,13,14}-*.ts',
  { eager: true },
);

async function mount(path: string): Promise<HTMLElement> {
  const target = document.createElement('div');
  document.body.append(target);
  await modules[path]?.default.render(target, { rtl: false });
  return target;
}

afterEach(() => document.body.replaceChildren());

test('every accessibility, i18n and theming example renders a real war-button', async () => {
  for (const path of Object.keys(modules)) {
    const target = await mount(path);
    await vi.waitFor(() =>
      expect(
        target.querySelector('war-button')?.shadowRoot?.querySelector('*'),
        path,
      ).toBeTruthy(),
    );
    target.remove();
  }
});

test('the helper example reports its result', async () => {
  const target = await mount('../examples/button/BUTT-A08-F20.ts');
  await vi.waitFor(() =>
    expect(target.querySelector('output')?.textContent).toBe('0 issues'),
  );
});

test('the result example shows the success text', async () => {
  const target = await mount('../examples/button/BUTT-A08-F11.ts');
  const button = target.querySelector('war-button');
  await vi.waitFor(() =>
    expect(button?.shadowRoot?.querySelector('[part=base]')).toBeTruthy(),
  );
  button?.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.click();
  await vi.waitFor(() =>
    expect(button?.shadowRoot?.textContent).toContain('Saved'),
  );
});

test('the delegation example logs the pressed action', async () => {
  const target = await mount('../examples/button/BUTT-A11-F10.ts');
  const button = target.querySelector('war-button');
  await vi.waitFor(() =>
    expect(button?.shadowRoot?.querySelector('[part=base]')).toBeTruthy(),
  );
  button?.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.click();
  expect(target.querySelector('output')?.textContent).toBe('open:1');
});
