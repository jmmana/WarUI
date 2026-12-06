import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  const control =
    checkbox.shadowRoot!.querySelector<HTMLButtonElement>('[part="control"]')!;
  const indicator =
    checkbox.shadowRoot!.querySelector<HTMLElement>('[part="indicator"]')!;
  return { checkbox, control, indicator };
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A03 visual variants and size', () => {
  it('CHEC-A03-F01 reflects size variants while preserving a minimum target', async () => {
    const { checkbox, control } = await mount({ size: 'lg' });
    expect(checkbox.getAttribute('size')).toBe('lg');
    expect(
      Number.parseFloat(getComputedStyle(control).minInlineSize),
    ).toBeGreaterThanOrEqual(24);
    checkbox.size = 'sm';
    await checkbox.updateComplete;
    expect(checkbox.getAttribute('size')).toBe('sm');
  });

  it('CHEC-A03-F02 applies square, rounded, and circular shapes', async () => {
    const { checkbox, indicator } = await mount({ shape: 'circle' });
    expect(getComputedStyle(indicator).borderRadius).toBe('50%');
    checkbox.shape = 'square';
    await checkbox.updateComplete;
    expect(checkbox.getAttribute('shape')).toBe('square');
    expect(WarCheckbox.styles.cssText).toContain(":host([shape='square'])");
  });

  it('CHEC-A03-F03 selects a semantic accent token without fixed colors', async () => {
    const { checkbox } = await mount({ color: 'success' });
    expect(checkbox.getAttribute('color')).toBe('success');
    expect(WarCheckbox.styles.cssText).toContain('--war-color-success');
  });

  it('CHEC-A03-F04 changes spacing through density tokens', async () => {
    const { checkbox } = await mount({ density: 'spacious' });
    expect(checkbox.getAttribute('density')).toBe('spacious');
    expect(WarCheckbox.styles.cssText).toContain('--war-space-md');
  });

  it('CHEC-A03-F05 renders a custom checked mark and slot', async () => {
    const { indicator } = await mount({
      checked: true,
      checkedIcon: '✓✓',
    });
    expect(indicator.textContent).toContain('✓✓');
    expect(indicator.querySelector('slot[name="checked-icon"]')).not.toBeNull();
  });

  it('CHEC-A03-F06 renders a custom mixed mark and slot', async () => {
    const { indicator } = await mount({
      indeterminate: true,
      indeterminateIcon: '—',
    });
    expect(indicator.textContent).toContain('—');
    expect(
      indicator.querySelector('slot[name="indeterminate-icon"]'),
    ).not.toBeNull();
  });

  it('CHEC-A03-F07 supports outlined and filled presentations', async () => {
    const { checkbox } = await mount({ variant: 'outlined' });
    expect(checkbox.getAttribute('variant')).toBe('outlined');
    expect(WarCheckbox.styles.cssText).toContain("[variant='outlined']");
  });

  it('CHEC-A03-F08 can opt into visible keyboard focus feedback', async () => {
    const { checkbox } = await mount({ focusRing: true });
    expect(checkbox.hasAttribute('focus-ring')).toBe(true);
    expect(WarCheckbox.styles.cssText).toContain(':focus-visible');
  });

  it('CHEC-A03-F09 clamps motion duration and supports disabling motion', async () => {
    const { checkbox, control } = await mount({ animationDuration: 5000 });
    expect(control.style.getPropertyValue('--war-checkbox-motion')).toBe(
      '2000ms',
    );
    checkbox.animated = false;
    await checkbox.updateComplete;
    expect(control.style.getPropertyValue('--war-checkbox-motion')).toBe('0ms');
    expect(WarCheckbox.styles.cssText).toContain('prefers-reduced-motion');
  });

  it('CHEC-A03-F10 exposes invalid state accessibly', async () => {
    const { control, checkbox } = await mount({ invalid: true });
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.hasAttribute('invalid')).toBe(true);
  });

  it('CHEC-A03-F11 blocks changes and exposes busy state while loading', async () => {
    const { checkbox, control } = await mount({ loading: true });
    expect(control.getAttribute('aria-busy')).toBe('true');
    expect(control.disabled).toBe(true);
    checkbox.toggle();
    expect(checkbox.checked).toBe(false);
  });

  it('CHEC-A03-F12 defines a monochrome print presentation', async () => {
    await mount({ checked: true });
    expect(WarCheckbox.styles.cssText).toContain('@media print');
    expect(WarCheckbox.styles.cssText).toContain("content: '✓'");
    expect(WarCheckbox.styles.cssText).toContain('box-shadow: none');
  });
});
