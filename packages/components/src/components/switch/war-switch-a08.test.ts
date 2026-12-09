import { themes } from '@warlockcode/warui-themes';
import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarSwitch> = {}): Promise<WarSwitch> {
  const el = new WarSwitch();
  el.textContent = 'Theme';
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const token = (el: WarSwitch, name: string) => el.style.getPropertyValue(name);

test('theme applies the built-in tokens and clears them when unset', async () => {
  const el = await make({ theme: 'dark' });
  expect(token(el, '--war-color-surface')).toBe(themes.dark.surface);
  el.theme = '';
  await el.updateComplete;
  expect(token(el, '--war-color-surface')).toBe('');
});

test('brand, tokens and palette produce plain exportable tokens', async () => {
  const el = await make({
    brand: themes.light.danger,
    tokens: { '--war-switch-height': '2rem', color: 'ignored' },
  });
  expect(token(el, '--war-color-primary')).toBe(themes.light.danger);
  expect(el.exportTokens()['--war-switch-height']).toBe('2rem');
  expect(el.exportTokens()).not.toHaveProperty('color');
  el.palette = 'blues';
  el.fontScale = 1.5;
  await el.updateComplete;
  expect(token(el, '--war-switch-track-on')).not.toBe('');
  expect(token(el, '--war-switch-font-scale')).toBe('1.5');
});

test('invalid brand input is ignored', async () => {
  const el = await make({ brand: 'nope' });
  expect(token(el, '--war-color-primary')).toBe('');
});
