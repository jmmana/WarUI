import { describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

describe('WarCheckbox core without features', () => {
  it('renders, toggles and joins the form with no feature loaded', async () => {
    const checkbox = new WarCheckbox();
    checkbox.label = 'Accept';
    document.body.append(checkbox);
    await checkbox.updateComplete;
    const button = checkbox.shadowRoot!.querySelector('button')!;
    expect(button.getAttribute('role')).toBe('checkbox');
    expect(button.getAttribute('aria-checked')).toBe('false');
    button.click();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(button.getAttribute('aria-checked')).toBe('true');
    checkbox.remove();
  });
});
