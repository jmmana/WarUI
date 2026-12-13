import { afterEach, expect, test } from 'vitest';
import { WarCascadingSelect } from './war-cascading-select.js';
import {
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('CASC-A08-F01 publishes a token set that can be read and written', async () => {
  const el = await make({});
  expect(WarCascadingSelect.tokenNames).toContain('--war-cascading-accent');
  expect(
    WarCascadingSelect.tokenNames.every((n) =>
      n.startsWith('--war-cascading-'),
    ),
  ).toBe(true);
  el.setToken('--war-cascading-radius', '2px');
  expect(el.getToken('--war-cascading-radius')).toBe('2px');
});

test('CASC-A08-F02 switches light, dark and auto and reports themechange', async () => {
  const el = await make({});
  const seen: unknown[] = [];
  el.addEventListener('war-themechange', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.setTheme('dark');
  await el.updateComplete;
  expect(el.getAttribute('theme')).toBe('dark');
  el.setTheme('light');
  expect(seen).toEqual([
    { theme: 'dark', previous: 'auto' },
    { theme: 'light', previous: 'dark' },
  ]);
});

test('CASC-A08-F03 has a high contrast theme', async () => {
  const el = await make({ theme: 'high-contrast', open: true });
  expect(el.getAttribute('theme')).toBe('high-contrast');
  expect(cascadingSelectOption(el, 'Colombia')!.dataset['active']).toBe('true');
});

test('CASC-A08-F04 density presets reflect to the host', async () => {
  const el = await make({ density: 'compact' });
  expect(el.getAttribute('density')).toBe('compact');
  el.density = 'comfortable';
  await el.updateComplete;
  expect(el.getAttribute('density')).toBe('comfortable');
});

test('CASC-A08-F05 exposes parts for deep styling and the active path flag', async () => {
  const el = await make({ open: true });
  for (const part of ['field', 'popup', 'column', 'option', 'arrow'])
    expect(
      el.shadowRoot!.querySelector(`[part~="${part}"]`),
      part,
    ).toBeTruthy();
  expect(cascadingSelectOption(el, 'Colombia')!.dataset['path']).toBeDefined();
});

test('CASC-A08-F06 column and panel appearance is set through tokens', async () => {
  const el = await make({
    open: true,
    columnStyle: {
      surface: 'var(--war-color-surface)',
      border: 'var(--war-color-border)',
    },
  });
  expect(el.getToken('--war-cascading-column-surface')).toBe(
    'var(--war-color-surface)',
  );
  expect(el.getToken('--war-cascading-column-border')).toBe(
    'var(--war-color-border)',
  );
});

test('CASC-A08-F07 option states are styled through tokens', async () => {
  const el = await make({
    stateStyles: { active: 'var(--war-color-primary)' },
  });
  expect(el.getToken('--war-cascading-option-active')).toBe(
    'var(--war-color-primary)',
  );
});

test('CASC-A08-F08 generates a theme from a seed colour', async () => {
  const el = await make({ brandColor: 'var(--war-color-primary)' });
  expect(el.getToken('--war-cascading-accent')).toBe(
    'var(--war-color-primary)',
  );
  expect(el.generateTheme('seed')['--war-cascading-option-active']).toContain(
    'color-mix',
  );
});

test('CASC-A08-F09 switches theme at run time with an optional transition', async () => {
  const el = await make({ themeTransition: true });
  expect(el.hasAttribute('theme-transition')).toBe(true);
  el.setTheme('dark');
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.field')).toBeTruthy();
  expect(el.theme).toBe('dark');
});

test('CASC-A08-F10 themes are scoped per instance', async () => {
  const a = await make({ theme: 'dark' });
  const b = await make({ theme: 'light' });
  a.setToken('--war-cascading-radius', '1px');
  expect(b.getToken('--war-cascading-radius')).not.toBe('1px');
  expect(a.getAttribute('theme')).not.toBe(b.getAttribute('theme'));
});

test('CASC-A08-F11 typography and icon tokens are settable', async () => {
  const el = await make({});
  el.setToken('--war-cascading-font-size', '1.25rem');
  expect(el.getToken('--war-cascading-font-size')).toBe('1.25rem');
});

test('CASC-A08-F12 exports and imports a versioned theme', async () => {
  const a = await make({ theme: 'dark' });
  a.setToken('--war-cascading-radius', '3px');
  const json = a.exportTheme();
  expect((JSON.parse(json) as { themeVersion: number }).themeVersion).toBe(1);
  const b = await make({});
  b.importTheme(json);
  expect(b.theme).toBe('dark');
  expect(b.getToken('--war-cascading-radius')).toBe('3px');
  expect(() => b.importTheme('{"themeVersion":9}')).toThrow();
});
