import { describe, expect, it } from 'vitest';
import './war-split-button.js';
import type { WarSplitButton } from './war-split-button.js';

describe('war-split-button core', () => {
  it('renders both buttons with no feature loaded', async () => {
    const split = document.createElement('war-split-button') as WarSplitButton;
    split.label = 'Save';
    document.body.append(split);
    await split.updateComplete;
    expect(
      split.shadowRoot?.querySelector('[part="primary-button"]'),
    ).toBeTruthy();
    expect(
      split.shadowRoot?.querySelector('[part~="trigger-button"]'),
    ).toBeTruthy();
    expect(split.shadowRoot?.querySelector('[part="shortcut"]')).toBeNull();
    split.remove();
  });
});
