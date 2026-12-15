import { describe, expect, it } from 'vitest';
import { WarCheckboxGroup } from './war-checkbox-group.js';

describe('WarCheckboxGroup core without features', () => {
  it('renders options and selects with no feature loaded', async () => {
    const group = new WarCheckboxGroup();
    group.label = 'Fruit';
    group.options = [
      { value: 'a', label: 'Apple' },
      { value: 'b', label: 'Banana' },
    ];
    document.body.append(group);
    await group.updateComplete;
    const inputs = group.shadowRoot!.querySelectorAll('input[type="checkbox"]');
    expect(inputs).toHaveLength(2);
    (inputs[1] as HTMLInputElement).click();
    await group.updateComplete;
    expect(group.selectedValues).toEqual(['b']);
    group.remove();
  });
});
