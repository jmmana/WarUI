import { afterEach, expect, test } from 'vitest';
import { WarToggleButton } from './war-toggle-button.js';
import {
  pickOne,
  resolveTheme,
  inheritedDensity,
} from './toggle-button-visual.js';

afterEach(() => document.body.replaceChildren());
async function add(setup: (el: WarToggleButton) => void = () => undefined) {
  const el = new WarToggleButton();
  el.textContent = 'Bold';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('invalid theme, variant, color and align are ignored', async () => {
  const el = await add((e) => {
    e.setAttribute('theme', 'neon');
    e.setAttribute('variant', 'x');
    e.setAttribute('color', ['pi', 'nk'].join(''));
    e.setAttribute('align', 'top');
  });
  expect(el.theme).toBeUndefined();
  expect(el.variant).toBeUndefined();
  expect(el.color).toBeUndefined();
  expect(el.align).toBeUndefined();
});

test('valid values reflect and fullWidth maps to full-width', async () => {
  const el = await add((e) => {
    e.variant = 'ghost';
    e.color = 'danger';
    e.fullWidth = true;
  });
  expect(el.getAttribute('variant')).toBe('ghost');
  expect(el.getAttribute('color')).toBe('danger');
  expect(el.hasAttribute('full-width')).toBe(true);
});

test('button part is an alias of base', async () => {
  const el = await add();
  const base = el.shadowRoot?.querySelector('[part~=button]');
  expect(base?.getAttribute('part')).toBe('base button');
  expect(base?.getAttribute('aria-pressed')).toBe('false');
});

test('state-specific icon slots follow the pressed state', async () => {
  const el = await add();
  const names = () =>
    [...(el.shadowRoot?.querySelectorAll('slot') ?? [])].map((s) => s.name);
  expect(names()).toContain('unpressed-icon');
  expect(names()).not.toContain('pressed-icon');
  el.pressed = true;
  await el.updateComplete;
  expect(names()).toContain('pressed-icon');
});

test('density is inherited from an ancestor', async () => {
  const wrap = document.createElement('div');
  wrap.setAttribute('density', 'compact');
  const el = new WarToggleButton();
  wrap.append(el);
  document.body.append(wrap);
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('compact');
  expect(inheritedDensity(el)).toBe('compact');
});

test('auto theme resolves from data-theme and .dark', () => {
  const a = document.createElement('div');
  a.setAttribute('data-theme', 'dark');
  const x = document.createElement('span');
  a.append(x);
  document.body.append(a);
  expect(resolveTheme(x)).toBe('dark');
  const b = document.createElement('div');
  b.className = 'dark';
  const y = document.createElement('span');
  b.append(y);
  document.body.append(b);
  expect(resolveTheme(y)).toBe('dark');
  expect(pickOne('a', ['a', 'b'] as const, undefined)).toBe('a');
});
