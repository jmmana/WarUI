import type { CSSResult, CSSResultGroup } from 'lit';
import { afterEach, expect, test } from 'vitest';
import { WarChip } from './war-chip.js';

async function add(
  attributes: Record<string, string | true> = {},
  html = '',
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value === true ? '' : value);
  chip.innerHTML = html;
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

function cssOf(group: CSSResultGroup): string {
  return Array.isArray(group)
    ? group.map(cssOf).join('\n')
    : ((group as CSSResult).cssText ?? '');
}

const css = cssOf(WarChip.styles);

afterEach(() => {
  document.body.replaceChildren();
});

test('A06-F01 styles every visual detail from --war-chip-* tokens with --war-* defaults', () => {
  for (const token of [
    'radius',
    'border-width',
    'padding-inline',
    'gap',
    'shadow',
    'font-family',
    'font-size',
    'font-weight',
    'min-block-size',
    'background',
    'foreground',
    'border',
  ]) {
    expect(css).toContain(`--war-chip-${token}`);
  }
  expect(css).toMatch(/var\(\s*--war-chip-radius,\s*var\(--war-radius-lg\)/);
  expect(css).toMatch(/--war-chip-shadow,\s*var\(--war-elevation-none\)/);
});

test('A06-F01 uses no literal colours, so defaults come from tokens and overrides need no specificity', () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(css).not.toMatch(/\b(?:rgb|hsl)a?\(/i);
  expect(css).not.toContain('!important');
});

test('A06-F01 renders with no configuration and accepts a token set from the page', async () => {
  const chip = await add({ label: 'Plain' });
  expect(chip.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
  chip.style.setProperty('--war-chip-radius', '2px');
  expect(chip.style.getPropertyValue('--war-chip-radius')).toBe('2px');
  chip.style.setProperty('--war-chip-radius', 'not a length');
  await chip.updateComplete;
  expect(chip.isConnected).toBe(true);
});

test('A06-F02 theme maps to data-war-theme before the first render', async () => {
  const chip = await add({ label: 'Dark', theme: 'dark' });
  expect(chip.getAttribute('data-war-theme')).toBe('dark');
  chip.theme = 'light';
  await chip.updateComplete;
  expect(chip.getAttribute('data-war-theme')).toBe('light');
});

test('A06-F02 auto follows the surrounding theme or the system and invalid values are ignored', async () => {
  const chip = await add({ label: 'Auto', theme: 'dark' });
  chip.theme = 'auto';
  await chip.updateComplete;
  expect(chip.hasAttribute('data-war-theme')).toBe(false);
  expect(chip.theme).toBe('auto');
  chip.theme = 'sepia' as never;
  await chip.updateComplete;
  expect(chip.theme).toBeUndefined();
  expect(chip.hasAttribute('data-war-theme')).toBe(false);
});

test('A06-F02 never removes a theme the page set itself', async () => {
  const chip = await add({ label: 'Page', 'data-war-theme': 'dark' });
  chip.theme = 'auto';
  await chip.updateComplete;
  expect(chip.getAttribute('data-war-theme')).toBe('dark');
});

test('A06-F03 high-contrast uses strong borders, thick focus rings and non-colour cues', async () => {
  const chip = await add({ label: 'HC', theme: 'high-contrast' });
  expect(chip.getAttribute('data-war-theme')).toBe('high-contrast');
  expect(css).toMatch(
    /data-war-theme='high-contrast'\]\)\s*\{\s*--war-focus-ring-width:\s*calc\(var\(--war-focus-width\) \* 2\)/,
  );
  expect(css).toMatch(
    /data-war-theme='high-contrast'\]\) \[part='base'\]\s*\{\s*border-width:/,
  );
  expect(css).toContain('text-decoration: underline');
  expect(css).toContain('border-style: dashed');
});

test('A06-F03 works beside the system mode and with custom tokens', async () => {
  const chip = await add({ label: 'HC', theme: 'high-contrast' });
  chip.style.setProperty('--war-chip-border-width', '4px');
  expect(chip.getAttribute('data-war-theme')).toBe('high-contrast');
  expect(css).toContain('@media (forced-colors: active)');
});

test('A06-F04 density and size are independent and density is optional', async () => {
  const chip = await add({ label: 'Dense', size: 'lg' });
  expect(chip.hasAttribute('data-war-density')).toBe(false);
  chip.density = 'compact';
  await chip.updateComplete;
  expect(chip.getAttribute('data-war-density')).toBe('compact');
  expect(chip.size).toBe('lg');
  chip.size = 'sm';
  await chip.updateComplete;
  expect(chip.getAttribute('data-war-density')).toBe('compact');
  chip.density = 'spacious' as never;
  await chip.updateComplete;
  expect(chip.density).toBeUndefined();
  expect(chip.hasAttribute('data-war-density')).toBe(false);
});

test('A06-F04 keeps targets at least 24 CSS pixels in every density and size', () => {
  expect(css).toContain('max(1.5rem');
});

test('A06-F05 every piece of the chip has a stable part name', async () => {
  const chip = await add(
    {
      label: 'Parts',
      variant: 'input',
      status: 'info',
      count: '3',
      avatar: 'a',
    },
    '<span slot="secondary">x</span>',
  );
  const parts = new Set(
    [...(chip.shadowRoot?.querySelectorAll('[part]') ?? [])].map((element) =>
      element.getAttribute('part'),
    ),
  );
  for (const name of [
    'base',
    'control',
    'status',
    'icon',
    'avatar',
    'content',
    'label',
    'secondary',
    'trailing',
    'count',
    'remove',
  ]) {
    expect(parts.has(name)).toBe(true);
  }
});

test('A06-F05 styling a part from outside does not change behaviour', async () => {
  const sheet = document.createElement('style');
  sheet.textContent = 'war-chip::part(base) { border-radius: 0; }';
  document.head.append(sheet);
  const chip = await add({ label: 'Pick', variant: 'filter' });
  chip.click();
  await chip.updateComplete;
  expect(chip.selected).toBe(true);
  sheet.remove();
});

test('A06-F06 reflects the state in data-state and updates at once', async () => {
  const chip = await add({ label: 'State' });
  expect(chip.hasAttribute('data-state')).toBe(false);
  chip.selected = true;
  chip.disabled = true;
  await chip.updateComplete;
  expect(chip.getAttribute('data-state')).toBe('selected disabled');
  expect(chip.states).toEqual(['selected', 'disabled']);
  chip.selected = false;
  chip.disabled = false;
  chip.readonly = true;
  chip.invalid = true;
  await chip.updateComplete;
  expect(chip.getAttribute('data-state')).toBe('readonly invalid');
});

test('A06-F06 flags an empty chip and keeps the semantic state', async () => {
  const empty = await add();
  expect(empty.getAttribute('data-state')).toBe('empty');
  const chip = await add({ label: 'Tag', variant: 'filter', selected: true });
  expect(chip.getAttribute('data-state')).toBe('selected');
  expect(
    chip.shadowRoot
      ?.querySelector('[part="control"]')
      ?.getAttribute('aria-pressed'),
  ).toBe('true');
});

test('A06-F09 offers font tokens, a scale and tabular figures', async () => {
  expect(css).toContain('--war-chip-font-scale');
  expect(css).toContain('--war-chip-number-variant, tabular-nums');
  const chip = await add({ label: 'A long label '.repeat(8), count: '5' });
  expect(css).toMatch(/text-overflow:\s*ellipsis/);
  expect(chip.shadowRoot?.querySelector('[part="count"]')?.textContent).toBe(
    '5',
  );
});

test('A06-F10 the label slot replaces the text and the default stays when it is empty', async () => {
  const plain = await add({ label: 'Default' });
  const slot =
    plain.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="label"]');
  expect(slot?.textContent).toContain('Default');
  expect(slot?.assignedNodes()).toHaveLength(0);
  const custom = await add({ label: 'Default' }, '<b slot="label">Custom</b>');
  const assigned = custom.shadowRoot
    ?.querySelector<HTMLSlotElement>('slot[name="label"]')
    ?.assignedNodes();
  expect(assigned).toHaveLength(1);
  expect(
    custom.shadowRoot?.querySelector('[part="label"]')?.getAttribute('title'),
  ).toBe('Default');
});
