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

describe('WarCheckbox A07 accessibility', () => {
  it('CHEC-A07-F01 exposes checkbox roles and all three checked states', async () => {
    const checkbox = await mount({ triState: true, checked: true });
    const control = checkbox.shadowRoot!.querySelector('[part="control"]')!;
    expect(control.getAttribute('role')).toBe('checkbox');
    expect(control.getAttribute('aria-checked')).toBe('true');
    checkbox.setIndeterminate(true);
    await checkbox.updateComplete;
    expect(control.getAttribute('aria-checked')).toBe('mixed');
    checkbox.uncheck();
    await checkbox.updateComplete;
    expect(control.getAttribute('aria-checked')).toBe('false');
  });

  it('CHEC-A07-F02 computes the name from the label or explicit aria-label', async () => {
    const checkbox = await mount({ label: 'Weekly updates' });
    let control = checkbox.shadowRoot!.querySelector('[part="control"]')!;
    expect(checkbox.shadowRoot!.getElementById(control.getAttribute('aria-labelledby')! )?.textContent).toContain('Weekly updates');
    checkbox.ariaLabel = 'Updates opt-in';
    await checkbox.updateComplete;
    control = checkbox.shadowRoot!.querySelector('[part="control"]')!;
    expect(control.getAttribute('aria-label')).toBe('Updates opt-in');
  });

  it('CHEC-A07-F03 activates with Space and Enter', async () => {
    const checkbox = await mount();
    const control = checkbox.shadowRoot!.querySelector('button')!;
    control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(checkbox.checked).toBe(true);
    control.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
    expect(checkbox.checked).toBe(false);
  });

  it('CHEC-A07-F04 provides a visible focus ring preference', async () => {
    const checkbox = await mount({ focusRing: true });
    expect(WarCheckbox.styles.cssText).toContain(':focus-visible');
    checkbox.focus();
    expect(checkbox.shadowRoot!.activeElement).toBe(checkbox.shadowRoot!.querySelector('button'));
  });

  it('CHEC-A07-F05 adapts checked state to forced-colors mode', () => {
    expect(WarCheckbox.styles.cssText).toContain('forced-colors: active');
    expect(WarCheckbox.styles.cssText).toContain('HighlightText');
  });

  it('CHEC-A07-F06 disables motion for reduced-motion users', () => {
    expect(WarCheckbox.styles.cssText).toContain('prefers-reduced-motion: reduce');
    expect(WarCheckbox.styles.cssText).toContain('animation-duration: 0ms');
  });

  it('CHEC-A07-F07 announces each state change in a polite live region', async () => {
    const checkbox = await mount({ announceChanges: true });
    checkbox.activate();
    await checkbox.updateComplete;
    const announcement = checkbox.shadowRoot!.querySelector('[part="announcement"]')!;
    expect(announcement.getAttribute('aria-live')).toBe('polite');
    expect(announcement.textContent).toBe('Checked');
  });

  it('CHEC-A07-F08 distinguishes disabled from read-only and blocks disabled input', async () => {
    const disabled = await mount({ disabled: true });
    const control = disabled.shadowRoot!.querySelector('button')!;
    expect(control.disabled).toBe(true);
    expect(control.getAttribute('aria-disabled')).toBe('true');
    const readonly = await mount({ readOnly: true });
    expect(readonly.shadowRoot!.querySelector('button')!.getAttribute('aria-readonly')).toBe('true');
  });

  it('CHEC-A07-F09 exposes required and invalid state to assistive technology', async () => {
    const checkbox = await mount({ required: true, invalid: true });
    const control = checkbox.shadowRoot!.querySelector('button')!;
    expect(control.getAttribute('aria-required')).toBe('true');
    expect(control.getAttribute('aria-invalid')).toBe('true');
  });

  it('CHEC-A07-F10 preserves the minimum touch target', async () => {
    const checkbox = await mount({ hitTarget: 1 });
    const control = checkbox.shadowRoot!.querySelector('button')!;
    expect(control.getAttribute('style')).toContain('--war-checkbox-hit-target: 24px');
  });

  it('CHEC-A07-F11 moves focus through a same-name group with arrow keys', async () => {
    const first = await mount({ name: 'navigation', label: 'First' });
    const second = await mount({ name: 'navigation', label: 'Second' });
    const control = first.shadowRoot!.querySelector('button')!;
    control.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(second.shadowRoot!.activeElement).toBe(second.shadowRoot!.querySelector('button'));
  });

  it('CHEC-A07-F12 exposes stable state, disabled, and invalid test hooks', async () => {
    const checkbox = await mount({ checked: true, invalid: true });
    const control = checkbox.shadowRoot!.querySelector('button')!;
    expect(control.dataset.warCheckboxState).toBe('true');
    expect(control.dataset.warCheckboxDisabled).toBe('false');
    expect(control.dataset.warCheckboxInvalid).toBe('true');
  });
});
