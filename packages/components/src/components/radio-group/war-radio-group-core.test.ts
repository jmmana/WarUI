import { describe, expect, it } from 'vitest';
import { WarRadioGroup } from './war-radio-group.js';

describe('WarRadioGroup core without features', () => {
  it('renders and selects with no feature loaded', async () => {
    const group = new WarRadioGroup();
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
