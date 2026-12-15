// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './war-toggle-button.js';
import type { WarToggleButton } from './war-toggle-button.js';

// happy-dom has no ElementInternals.
HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

describe('WarToggleButton core without features', () => {
  it('renders and toggles with no feature loaded', async () => {
    const el = document.createElement('war-toggle-button') as WarToggleButton;
    el.textContent = 'Pin';
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
    expect(el.toggle()).toBe(true);
    el.remove();
  });
});
