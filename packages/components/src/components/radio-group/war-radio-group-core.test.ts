// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './war-radio-group.js';
import type { WarRadioGroup } from './war-radio-group.js';

// happy-dom has no ElementInternals.
HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

describe('WarRadioGroup core without features', () => {
  it('renders and selects with no feature loaded', async () => {
    const group = document.createElement('war-radio-group') as WarRadioGroup;
    group.options = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ];
    document.body.append(group);
    await group.updateComplete;
    expect(group.shadowRoot!.querySelectorAll('input[type="radio"]').length).toBe(2);
    expect(group.select('b')).toBe(true);
    expect(group.value).toBe('b');
    group.remove();
  });
});
