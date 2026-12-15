import { describe, expect, it } from 'vitest';
import './war-copy-button.js';

describe('war-copy-button core', () => {
  it('renders the button with no feature loaded', async () => {
    const button = document.createElement('war-copy-button');
    button.value = 'hello';
    document.body.append(button);
    await button.updateComplete;
    expect(button.shadowRoot?.querySelector('[part=base]')).toBeTruthy();
    button.remove();
  });
});
