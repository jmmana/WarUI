import { afterEach, expect, it } from 'vitest';
import { createNumericTheme } from './numeric-theme.js';
import { warTestUtils as t } from './numeric-test-utils.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => document.body.replaceChildren());

it('NUME-A08-F01 applies design tokens', async () => {
  const field = await t.mount({
    tokens: { radius: '10px', padding: '1em' },
  });
  expect(field.style.getPropertyValue('--war-numeric-text-box-radius')).toBe(
    '10px',
  );
  field.tokens = { radius: '2px' };
  await field.updateComplete;
  expect(field.style.getPropertyValue('--war-numeric-text-box-radius')).toBe(
    '2px',
  );
  expect(field.style.getPropertyValue('--war-numeric-text-box-padding')).toBe(
    '',
  );
});

it('NUME-A08-F03 switches to the high-contrast theme', async () => {
  const field = await t.mount({ theme: 'high-contrast' });
  expect(field.getAttribute('data-effective-theme')).toBe('high-contrast');
  expect(field.getAttribute('theme')).toBe('high-contrast');
});

it('NUME-A08-F04 combines density and size', async () => {
  const field = await t.mount({ density: 'compact', size: 'sm' });
  expect(field.getAttribute('density')).toBe('compact');
  expect(field.getAttribute('size')).toBe('sm');
  field.density = 'spacious';
  field.size = 'lg';
  await field.updateComplete;
  expect(field.getAttribute('density')).toBe('spacious');
  expect(field.getAttribute('size')).toBe('lg');
});

it('NUME-A08-F05 exposes the documented parts', async () => {
  const field = await t.mount({
    label: 'A',
    showSpinners: true,
    clearable: true,
    value: 1,
    startAdornment: '$',
    caption: 'c',
    description: 'd',
  });
  const parts = new Set(
    [...field.shadowRoot!.querySelectorAll('[part]')].flatMap((el) =>
      el.getAttribute('part')!.split(' '),
    ),
  );
  for (const name of [
    'label',
    'row',
    'input',
    'spinner',
    'spinner-up',
    'spinner-down',
    'clear',
    'adornment-start',
    'adornment-end',
    'caption',
    'description',
  ])
    expect(parts.has(name), name).toBe(true);
});

it('NUME-A08-F06 exposes state for styling', async () => {
  const field = await t.mount({ min: 0, value: 1 });
  expect(field.getAttribute('data-state')).toBe('idle');
  field.clamp = false;
  field.value = -5;
  await field.updateComplete;
  expect(field.getAttribute('data-state')).toBe('invalid');
  field.disabled = true;
  await field.updateComplete;
  expect(field.getAttribute('data-state')).toBe('disabled');
});

it('NUME-A08-F07 builds a theme from a brand colour', async () => {
  const theme = createNumericTheme('var(--brand)');
  expect(theme.accent).toBe('var(--brand)');
  const field = await t.mount({ brand: 'var(--brand)' });
  expect(field.style.getPropertyValue('--war-numeric-text-box-accent')).toBe(
    'var(--brand)',
  );
  expect(
    field.style.getPropertyValue('--war-numeric-text-box-border'),
  ).toContain('color-mix');
});

it('NUME-A08-F08 maps the value to a colour scale', async () => {
  const field = await t.mount({
    min: 0,
    max: 100,
    value: 100,
    colorScale: 'sequential',
    palette: 'success',
  });
  const mix = () =>
    field.style.getPropertyValue('--war-numeric-text-box-scale-mix');
  expect(mix()).toBe('35%');
  expect(
    field.style.getPropertyValue('--war-numeric-text-box-scale-color'),
  ).toContain('success');
  field.value = 0;
  await field.updateComplete;
  expect(mix()).toBe('0%');
  field.colorScale = 'diverging';
  await field.updateComplete;
  expect(mix()).toBe('35%');
  expect(
    field.style.getPropertyValue('--war-numeric-text-box-scale-color'),
  ).toContain('danger');
});

it('NUME-A08-F09 scales the font', async () => {
  const field = await t.mount({ fontScale: 1.25 });
  expect(
    field.style.getPropertyValue('--war-numeric-text-box-font-scale'),
  ).toBe('1.25');
});

it('NUME-A08-F10 accepts slotted content', async () => {
  const field = new WarNumericTextBox();
  const tip = document.createElement('span');
  tip.slot = 'tooltip';
  tip.textContent = 'Slotted tip';
  const empty = document.createElement('i');
  empty.slot = 'empty';
  field.append(tip, empty);
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  expect(root.querySelector('slot[name="tooltip"]')).not.toBeNull();
  expect(root.querySelector('slot[name="empty"]')).not.toBeNull();
  field.value = 4;
  await field.updateComplete;
  expect(root.querySelector('slot[name="empty"]')).toBeNull();
});

it('NUME-A08-F11 inherits the theme from a scope', async () => {
  const scope = document.body.appendChild(document.createElement('div'));
  scope.setAttribute('data-theme', 'dark');
  const field = await t.mount({}, scope);
  expect(field.effectiveTheme).toBe('dark');
  field.theme = 'light';
  await field.updateComplete;
  expect(field.getAttribute('data-effective-theme')).toBe('light');
});

it('NUME-A08-F12 exports tokens as CSS text', async () => {
  const css = WarNumericTextBox.exportTokens('.app');
  expect(css).toContain('.app {');
  expect(css).toContain('--war-numeric-text-box-radius');
  const field = await t.mount({ tokens: { radius: '3px' } });
  expect(field.exportTokens()).toContain('--war-numeric-text-box-radius: 3px;');
});
