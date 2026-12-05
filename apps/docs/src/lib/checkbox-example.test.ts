import { afterEach, describe, expect, it } from 'vitest';
import { checkboxExample } from './checkbox-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox live examples', () => {
  it('provides one source-backed runnable example per A01 feature', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A01-F${String(index).padStart(2, '0')}`;
      const example = checkboxExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('renders an interactive checkbox, state output, event log and methods', async () => {
    const target = document.createElement('div');
    await checkboxExample('CHEC-A01-F01').render(target, {
      defaultChecked: false,
    });
    const checkbox = target.querySelector('war-checkbox') as HTMLElement & {
      checked: boolean;
    };
    expect(checkbox).not.toBeNull();
    expect(target.querySelector('output')?.textContent).toContain(
      'checked=false',
    );
    const toggle = [...target.querySelectorAll('button')].find(
      (button) => button.textContent === 'Toggle',
    );
    toggle?.click();
    expect(checkbox.checked).toBe(true);
    expect(target.textContent).toContain('war-change');
  });

  it('fails clearly for a feature ID outside A01', () => {
    expect(() => checkboxExample('CHEC-A01-F13')).toThrow(
      'Unknown checkbox feature',
    );
  });
});
