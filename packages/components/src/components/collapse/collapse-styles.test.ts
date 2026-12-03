import { afterEach, expect, test, vi } from 'vitest';
import { themes } from '@warlockcode/warui-themes';
import { collapseStyles } from './collapse-styles.js';
import { WarCollapse } from './war-collapse.js';

const rules = collapseStyles.map((style) => style.cssText).join('\n');

async function mount(attributes: Record<string, string> = {}, markup = '') {
  const element = new WarCollapse();
  element.duration = 0;
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  element.innerHTML = markup;
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

test('COLL-A06-F01 exposes inheritable component tokens with shared defaults', async () => {
  const element = await mount();
  const region = document.createElement('section');
  region.style.setProperty('--war-collapse-radius', '1rem');
  region.append(element);
  document.body.append(region);
  expect(
    element.parentElement?.style.getPropertyValue('--war-collapse-radius'),
  ).toBe('1rem');
  expect(rules).not.toMatch(/--war-collapse-radius\s*:/);
  expect(rules).toMatch(/var\(\s*--war-collapse-radius,/);
  expect(rules).toContain('var(--war-radius-md, 0.5rem)');
});

test('COLL-A06-F02 reflects theme overrides and emits complete shared palettes for media-driven auto mode', async () => {
  const element = await mount({ theme: 'auto' });
  expect(element.theme).toBe('auto');
  expect(rules).toContain('@media (prefers-color-scheme: dark)');
  for (const palette of [themes.light, themes.dark]) {
    for (const [name, color] of Object.entries(palette)) {
      expect(rules).toContain(`--collapse-default-${name}: ${color};`);
    }
  }
  element.theme = 'dark';
  await element.updateComplete;
  expect(element.getAttribute('theme')).toBe('dark');
  element.setAttribute('theme', 'invalid');
  await element.updateComplete;
  expect(element.theme).toBeUndefined();
  expect(element.hasAttribute('theme')).toBe(false);
});

test('COLL-A06-F03 high contrast supplies a complete shared palette and stronger outlines', async () => {
  const element = await mount({ theme: 'high-contrast' });
  expect(element.theme).toBe('high-contrast');
  for (const [name, color] of Object.entries(themes['high-contrast'])) {
    expect(rules).toContain(`--collapse-default-${name}: ${color};`);
  }
  expect(rules).toContain('--collapse-border-width: 2px');
  expect(rules).toContain('--collapse-focus-width: 3px');
  expect(rules).toContain('@media (forced-colors: active)');
});

test('COLL-A06-F04 normalizes shared vocabulary while size and density remain independent', async () => {
  const element = await mount({
    density: 'compact',
    size: 'xl',
    tone: 'info',
    appearance: 'soft',
    shape: 'pill',
  });
  element.size = 'sm';
  await element.updateComplete;
  expect(element.getAttribute('size')).toBe('sm');
  expect(element.getAttribute('density')).toBe('compact');
  expect(rules).toContain('var(--war-control-padding-inline');
  expect(rules).toContain('max(2.75rem');
  expect(rules).toContain(
    'var(--war-color-info-container, var(--collapse-default-info-container))',
  );
  expect(rules).toContain(":host([shape='pill'])");
  element.setAttribute('density', 'invalid');
  await element.updateComplete;
  expect(element.hasAttribute('density')).toBe(false);
});

test('COLL-A06-F05 publishes the parts independently of disclosure behaviour', async () => {
  const element = await mount();
  for (const name of ['header', 'trigger', 'icon', 'panel', 'content']) {
    expect(
      element.shadowRoot?.querySelector(`[part~="${name}"]`),
    ).not.toBeNull();
  }
  element.triggerButton?.click();
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A06-F06 reflects concurrent states including empty before lazy mounting', async () => {
  const element = await mount({ lazy: '', disabled: '', loading: '' });
  expect(element.getAttribute('data-state')).toBe(
    'closed disabled loading empty',
  );
  expect(element.triggerButton?.disabled).toBe(true);
  element.append(document.createTextNode('Loaded'));
  element.open = true;
  await vi.waitFor(() =>
    expect(element.getAttribute('data-state')).toBe('open disabled loading'),
  );
  expect(element.triggerButton?.getAttribute('aria-expanded')).toBe('true');
  expect(
    element.shadowRoot
      ?.querySelector('[part=panel]')
      ?.getAttribute('aria-busy'),
  ).toBe('true');
});

test('COLL-A06-F08 supports built-in and custom accents with an independent disclosure cue', async () => {
  const element = await mount({ palette: 'sequential', 'color-scale': '99' });
  expect(element.colorScale).toBe(3);
  for (const name of ['sequential', 'diverging', 'categorical']) {
    expect(rules).toContain(`[palette='${name}']`);
  }
  expect(rules).toContain('var(--war-collapse-palette-accent');
  element.palette = 'custom';
  element.open = true;
  await element.updateComplete;
  expect(element.getAttribute('palette')).toBe('custom');
  expect(
    element.shadowRoot?.querySelector('[part=icon]')?.textContent?.trim(),
  ).toBe('−');
});

test('COLL-A06-F09 bounds font scaling and retains wrapping and tabular figures', async () => {
  const element = await mount({ 'font-scale': '99' });
  expect(element.fontScale).toBe(2);
  expect(element.style.getPropertyValue('--collapse-font-scale')).toBe('2');
  expect(rules).toContain('overflow-wrap: anywhere');
  expect(rules).toContain('var(--war-collapse-font-numeric, tabular-nums)');
  element.fontScale = 1;
  await element.updateComplete;
  expect(element.style.getPropertyValue('--collapse-font-scale')).toBe('');
});

test('COLL-A06-F10 supplies defaults and keeps native naming and activation for slots', async () => {
  const element = await mount(
    { open: '' },
    '<strong slot="label">Record</strong><span slot="empty">No records</span>',
  );
  const label =
    element.shadowRoot?.querySelector<HTMLSlotElement>('slot[name=label]');
  const empty =
    element.shadowRoot?.querySelector<HTMLSlotElement>('slot[name=empty]');
  expect(label?.textContent?.trim()).toBe('Details');
  expect(label?.assignedElements()[0]?.textContent).toBe('Record');
  expect(element.triggerButton?.getAttribute('aria-label')).toBe('Record');
  expect(empty?.textContent).toBe('No content.');
  expect(empty?.assignedElements()[0]?.textContent).toBe('No records');
  element.triggerButton?.click();
  await element.updateComplete;
  expect(element.open).toBe(false);
});
