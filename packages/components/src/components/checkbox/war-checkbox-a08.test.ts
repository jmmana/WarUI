import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return checkbox;
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A08 design tokens and themes', () => {
  it('CHEC-A08-F01 defines a component token surface with semantic fallbacks', () => {
    expect(WarCheckbox.styles.cssText).toContain('--war-checkbox-accent-primary');
    expect(WarCheckbox.styles.cssText).toContain('--war-color-primary');
    expect(WarCheckbox.styles.cssText).toContain('--war-checkbox-motion');
  });

  it('CHEC-A08-F02 supports light, dark, and automatic color schemes', async () => {
    const checkbox = await mount({ theme: 'dark' });
    expect(checkbox.getAttribute('theme')).toBe('dark');
    expect(WarCheckbox.styles.cssText).toContain("[theme='light']");
    expect(WarCheckbox.styles.cssText).toContain('prefers-color-scheme: dark');
    checkbox.theme = 'light';
    await checkbox.updateComplete;
    expect(checkbox.getAttribute('theme')).toBe('light');
  });

  it('CHEC-A08-F03 provides an explicit high-contrast theme', () => {
    expect(WarCheckbox.styles.cssText).toContain("[theme='high-contrast']");
    expect(WarCheckbox.styles.cssText).toContain('border-width: 2px');
    expect(WarCheckbox.styles.cssText).toContain('forced-colors: active');
  });

  it('CHEC-A08-F04 maps density presets to spacing tokens', () => {
    const css = WarCheckbox.styles.cssText;
    expect(css).toContain("[density='compact']");
    expect(css).toContain("[density='comfortable']");
    expect(css).toContain("[density='spacious']");
  });

  it('CHEC-A08-F05 exposes stable shadow parts for consumer styling', () => {
    const css = WarCheckbox.styles.cssText;
    for (const part of ['row', 'control', 'indicator', 'label', 'description', 'error'])
      expect(css).toContain(`[part='${part}']`);
  });

  it('CHEC-A08-F06 maps status accents through semantic and brand tokens', () => {
    const css = WarCheckbox.styles.cssText;
    expect(css).toContain('--war-checkbox-brand-success');
    expect(css).toContain('--war-checkbox-accent-danger');
    expect(css).toContain('--war-checkbox-on-accent');
  });

  it('CHEC-A08-F07 clamps motion duration and exposes its token', async () => {
    const checkbox = await mount({ animationDuration: 700 });
    expect(checkbox.shadowRoot!.querySelector('button')!.getAttribute('style')).toContain('700ms');
    checkbox.animationDuration = 3000;
    await checkbox.updateComplete;
    expect(checkbox.shadowRoot!.querySelector('button')!.getAttribute('style')).toContain('2000ms');
  });

  it('CHEC-A08-F08 supports brand-level overrides without fixed colors', () => {
    expect(WarCheckbox.styles.cssText).toContain('--war-checkbox-brand-primary');
    expect(WarCheckbox.styles.cssText).toContain('--war-checkbox-brand-warning');
  });

  it('CHEC-A08-F09 layers component variables over semantic design tokens', () => {
    const css = WarCheckbox.styles.cssText;
    expect(css).toContain('var(--war-checkbox-accent-primary)');
    expect(css).toContain('var(--war-color-primary');
  });

  it('CHEC-A08-F10 switches themes by a single reflected property update', async () => {
    const checkbox = await mount({ theme: 'light' });
    checkbox.theme = 'dark';
    await checkbox.updateComplete;
    expect(checkbox.getAttribute('theme')).toBe('dark');
  });

  it('CHEC-A08-F11 returns a finite token-inspection snapshot', async () => {
    const checkbox = await mount({ color: 'success', density: 'compact' });
    const tokens = checkbox.getDesignTokens();
    expect(Object.keys(tokens)).toContain('--war-checkbox-accent');
    expect(Object.keys(tokens)).toContain('--war-checkbox-hit-target');
    expect(Object.keys(tokens)).toHaveLength(10);
  });

  it('CHEC-A08-F12 simplifies tokens and motion for print', () => {
    expect(WarCheckbox.styles.cssText).toContain('@media print');
    expect(WarCheckbox.styles.cssText).toContain('--war-checkbox-motion: 0ms');
    expect(WarCheckbox.styles.cssText).toContain('transition-duration: 0ms !important');
    expect(WarCheckbox.styles.cssText).toContain('box-shadow: none');
  });
});
