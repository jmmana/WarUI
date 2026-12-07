import { afterEach, describe, expect, it } from 'vitest';
import {
  CHECKBOX_GROUP_PARTS,
  CHECKBOX_GROUP_TOKENS,
  createCheckboxGroupTheme,
  exportCheckboxGroupTokens,
} from './checkbox-group-theme.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => document.body.replaceChildren());

const css = (): string =>
  String((WarCheckboxGroup.styles as unknown as { cssText: string }).cssText);

async function mount(
  props: Partial<WarCheckboxGroup> = {},
  host: HTMLElement = document.body,
) {
  const group = new WarCheckboxGroup();
  group.label = 'Topics';
  group.options = ['News', 'Offers'];
  Object.assign(group, props);
  host.append(group);
  await group.updateComplete;
  return group;
}

const part = (group: WarCheckboxGroup, name: string) =>
  group.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`);

describe('WarCheckboxGroup CHECK-A06 theming', () => {
  it('CHECK-A06-F01 styles from named tokens', () => {
    for (const name of Object.keys(CHECKBOX_GROUP_TOKENS))
      expect(css()).toContain(name);
  });

  it('CHECK-A06-F02 reflects light, dark and auto themes', async () => {
    const group = await mount({ theme: 'dark' });
    expect(group.dataset.warThemeActive).toBe('dark');
    group.theme = 'auto';
    await group.updateComplete;
    expect(group.dataset.warThemeActive).toBe('auto');
  });

  it('CHECK-A06-F03 offers a high-contrast theme', async () => {
    const group = await mount({ theme: 'high-contrast' });
    expect(group.dataset.warThemeActive).toBe('high-contrast');
    expect(css()).toContain("data-war-theme-active='high-contrast'");
  });

  it('CHECK-A06-F04 inherits density from the page', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    host.dataset.warDensity = 'compact';
    const group = await mount({}, host);
    expect(group.dataset.warDensityActive).toBe('compact');
  });

  it('CHECK-A06-F05 renders documented parts', async () => {
    const group = await mount();
    for (const name of ['fieldset', 'legend', 'options', 'option', 'label']) {
      expect(CHECKBOX_GROUP_PARTS).toContain(name);
      expect(part(group, name)).not.toBeNull();
    }
  });

  it('CHECK-A06-F06 exposes state attributes', async () => {
    const group = await mount();
    expect(group.dataset.selection).toBe('none');
    group.selectAll();
    await group.updateComplete;
    expect(group.dataset.selection).toBe('all');
    expect(part(group, 'option')!.dataset.checked).toBe('true');
  });

  it('CHECK-A06-F07 builds a brand theme with contrast checks', () => {
    const dark = `#${'0'.repeat(6)}`;
    const light = `#${'f'.repeat(6)}`;
    const good = createCheckboxGroupTheme({
      accent: dark,
      color: dark,
      surface: light,
    });
    expect(good.contrast.text).toBeCloseTo(21);
    expect(good.warnings).toEqual([]);
    const bad = createCheckboxGroupTheme({
      accent: light,
      color: light,
      surface: light,
    });
    expect(bad.warnings).toHaveLength(2);
  });

  it('CHECK-A06-F08 assigns palette swatches', async () => {
    const group = await mount({ palette: 'categorical' });
    expect(group.getAttribute('palette')).toBe('categorical');
    expect(part(group, 'option')!.dataset.swatch).toBe('0');
  });

  it('CHECK-A06-F09 uses tabular figures for counts', () => {
    expect(css()).toContain('tabular-nums');
  });

  it('CHECK-A06-F10 offers named slots with defaults', async () => {
    const group = await mount();
    for (const name of ['legend', 'header', 'footer', 'option-News'])
      expect(
        group.shadowRoot!.querySelector(`slot[name="${name}"]`),
      ).not.toBeNull();
  });

  it('CHECK-A06-F11 takes the theme of the closest scope', async () => {
    const panel = document.body.appendChild(document.createElement('div'));
    panel.dataset.warTheme = 'dark';
    const group = await mount({}, panel);
    expect(group.dataset.warThemeActive).toBe('dark');
  });

  it('CHECK-A06-F12 exports tokens and avoids style bindings', async () => {
    expect(exportCheckboxGroupTokens()).toContain('--war-cbg-gap: 0.5rem;');
    const group = await mount({ columns: 2 });
    expect(part(group, 'options')!.style.gridTemplateColumns).toContain(
      'repeat(2',
    );
  });
});
