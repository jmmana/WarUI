import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/button/BUTT-A07-*.ts',
  { eager: true },
);

type Stateful = HTMLElement & { updateComplete: Promise<unknown> };

async function mount(id: string): Promise<HTMLElement> {
  const target = document.createElement('div');
  document.body.append(target);
  const example = modules[`../examples/button/BUTT-${id}.ts`]?.default;
  await example?.render(target, { rtl: false });
  await settle(target);
  return target;
}

async function settle(target: HTMLElement): Promise<void> {
  for (let pass = 0; pass < 2; pass++)
    for (const el of target.querySelectorAll<Stateful>('*'))
      await el.updateComplete;
}

const base = (el: Element | null | undefined): HTMLElement =>
  el?.shadowRoot?.querySelector('[part=base]') as HTMLElement;
const log = (target: HTMLElement): string =>
  target.querySelector('output')?.textContent ?? '';

afterEach(() => document.body.replaceChildren());

test('every compound example renders a real war-button', async () => {
  expect(Object.keys(modules)).toHaveLength(20);
  for (const path of Object.keys(modules)) {
    const target = await mount(path.slice(-'A07-F01.ts'.length, -3));
    const button = target.querySelector('war-button');
    expect(base(button), path).toBeTruthy();
    target.remove();
  }
});

test('toggle button and selection groups expose pressed state', async () => {
  const toggle = await mount('A07-F05');
  base(toggle.querySelector('war-button')).click();
  await settle(toggle);
  expect(log(toggle)).toBe('pressed true');

  const single = await mount('A07-F06');
  const [, week] = single.querySelectorAll('war-button');
  base(week).click();
  await settle(single);
  expect(base(week).getAttribute('aria-pressed')).toBe('true');
  expect(log(single)).toContain('Week');

  const multi = await mount('A07-F07');
  const items = [...multi.querySelectorAll('war-button')];
  for (const item of items) {
    base(item).click();
    await settle(multi);
  }
  expect(
    items.filter((i) => base(i).getAttribute('aria-pressed') === 'true'),
  ).toHaveLength(2);
});

test('controlled group, menu trigger, close and form', async () => {
  const controlled = await mount('A07-F08');
  base(controlled.querySelectorAll('war-button')[2]).click();
  expect(log(controlled)).toBe('host applied Month');

  const menu = await mount('A07-F11');
  const trigger = base(menu.querySelector('war-button'));
  trigger.click();
  await settle(menu);
  expect(trigger.getAttribute('aria-expanded')).toBe('true');

  const close = await mount('A07-F13');
  base(close.querySelector('war-button')).click();
  expect(close.querySelector('[data-alert]')).toBeNull();

  const form = await mount('A07-F19');
  base(form.querySelector('war-button[type=submit]')).click();
  await settle(form);
  // happy-dom has no form-associated custom elements: assert the wiring.
  expect(log(form)).toContain('plan=');
  expect(
    base(form.querySelector('war-button-group war-button')).getAttribute(
      'aria-pressed',
    ),
  ).toBe('true');
});
