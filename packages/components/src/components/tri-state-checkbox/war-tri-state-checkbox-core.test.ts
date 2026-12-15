import { describe, expect, it } from 'vitest';
import { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

describe('WarTriStateCheckbox core without features', () => {
  it('renders and cycles with no feature loaded', async () => {
    const el = new WarTriStateCheckbox();
    el.label = 'All';
    document.body.append(el);
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.getAttribute('aria-checked')).toBe('false');
    button.click();
    await el.updateComplete;
    expect(button.getAttribute('aria-checked')).toBe('mixed');
    expect(el.shadowRoot!.querySelector('[part=badge]')).toBeNull();
    el.remove();
  });
});
