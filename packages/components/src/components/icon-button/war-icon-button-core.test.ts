import { describe, expect, it } from 'vitest';
import './war-icon-button.js';
import type { WarIconButton } from './war-icon-button.js';

describe('war-icon-button core', () => {
  it('renders a native control with no feature loaded', async () => {
    const button = document.createElement('war-icon-button') as WarIconButton;
    button.label = 'Close';
    document.body.append(button);
    await button.updateComplete;
    expect(button.shadowRoot?.querySelector('[part=base]')).toBeTruthy();
    expect(button.hasAttribute('data-responsive-size')).toBe(false);
    button.remove();
  });
});
