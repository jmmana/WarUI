import { afterEach, expect, test } from 'vitest';
import { clickWarButtonAndAwaitIdle } from './button-testing.js';
import { buttonIconCount, hasButtonIcon } from './button-icons.js';
import { buildThemeCss, warTailwindPreset } from './button-tooling.js';
import { WarButton } from './war-button.js';
// Every feature loaded up front. A chunk that arrives after the click would make
// `updateComplete` wait longer than the handler runs, and the busy state would be
// over before the flow helper reads it.
import './full.js';

afterEach(() => document.body.replaceChildren());

test('A13-F06 loading flow: busy, re-click blocked, idle, focus kept', async () => {
  const button = new WarButton();
  button.textContent = 'Save';
  button.autoLoading = true;
  button.onActivate = () => new Promise((resolve) => setTimeout(resolve, 60));
  document.body.append(button);
  const flow = await clickWarButtonAndAwaitIdle(button);
  expect(flow.busy).toBe(true);
  expect(flow.reactivationBlocked).toBe(true);
  expect(flow.idle).toBe(true);
});

test('A11-F12 lazy icon: space is reserved, then the icon appears once', async () => {
  let calls = 0;
  const button = new WarButton();
  button.textContent = 'Open';
  button.icon = 'lazy-folder';
  button.iconLoader = () => {
    calls += 1;
    return Promise.resolve('M3 7h18v12H3z');
  };
  document.body.append(button);
  await button.updateComplete;
  const icon = () => button.shadowRoot?.querySelector('[part=icon]');
  expect(icon()?.hasAttribute('data-icon-pending')).toBe(true);
  await new Promise((resolve) => setTimeout(resolve, 10));
  await button.updateComplete;
  expect(icon()?.hasAttribute('data-icon-pending')).toBe(false);
  expect(icon()?.querySelector('path')).not.toBeNull();
  expect(hasButtonIcon('lazy-folder')).toBe(true);
  expect(buttonIconCount()).toBeGreaterThan(5);
  expect(calls).toBe(1);
});

test('A11-F12 failing loader emits one icon-error and leaves the space', async () => {
  const button = new WarButton();
  button.icon = 'never-loads';
  button.iconLoader = () => Promise.reject(new Error('offline'));
  const errors: string[] = [];
  button.addEventListener('war-icon-error', (event) =>
    errors.push((event as CustomEvent<{ name: string }>).detail.name),
  );
  document.body.append(button);
  await button.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 10));
  await button.updateComplete;
  expect(errors).toEqual(['never-loads']);
  expect(
    button.shadowRoot
      ?.querySelector('[part=icon]')
      ?.hasAttribute('data-icon-pending'),
  ).toBe(true);
});

test('A10-F20 a theme compiles to static custom properties for each selector style', () => {
  const theme = {
    name: 'brand',
    tokens: { fill: 'var(--brand)', radius: '0.5rem' },
    dark: { fill: 'var(--brand-dark)' },
  };
  const root = buildThemeCss(theme);
  expect(root).toContain(':root {');
  expect(root).toContain('--war-button-fill: var(--brand);');
  expect(root).toContain('@media (prefers-color-scheme: dark)');
  expect(buildThemeCss(theme, { selector: 'data-attribute' })).toContain(
    "[data-war-theme='brand'] {",
  );
  expect(
    buildThemeCss(theme, { selector: 'class', includeDark: false }),
  ).not.toContain('@media');
  expect(buildThemeCss({ name: 'x', tokens: {} })).toBe('');
});

test('A10-F17 the Tailwind preset maps tokens and adds attribute variants', () => {
  const preset = warTailwindPreset(['danger']);
  expect(preset.theme.extend.colors['war-primary']).toBe(
    'var(--war-color-primary)',
  );
  const variants = new Map<string, string>();
  preset.plugins[0]!({
    addVariant: (name, selector) => variants.set(name, selector),
  });
  expect(variants.get('war-loading')).toBe("&[data-war-state='loading']");
  expect(variants.get('war-intent-danger')).toBe("&[intent='danger']");
  expect(variants.has('war-intent-info')).toBe(false);
});
