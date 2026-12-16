import { describe, expect, it } from 'vitest';
import './war-button.js';
import type { WarButton } from './war-button.js';

describe('war-button core', () => {
  it('renders the label and a native button with no feature loaded', async () => {
    const button = document.createElement('war-button') as WarButton;
    button.textContent = 'Save';
    document.body.append(button);
    await button.updateComplete;
    expect(button.shadowRoot?.querySelector('button')).toBeTruthy();
    expect(button.shadowRoot?.querySelector('[part=label]')).toBeTruthy();
    button.remove();
  });
});
