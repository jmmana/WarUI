import { afterEach, describe, expect, it } from 'vitest';
import { checkboxLabelExample } from './checkbox-label-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A02 live examples', () => {
  it('provides a source-backed interactive example for every label feature', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A02-F${String(index).padStart(2, '0')}`;
      const example = checkboxLabelExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.api?.length).toBeGreaterThan(0);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('renders the checkbox, label actions and supporting state', async () => {
    const target = document.createElement('div');
    await checkboxLabelExample('CHEC-A02-F04').render(target, {
      richLabel: true,
    });
    expect(target.querySelector('war-checkbox')).not.toBeNull();
    expect(target.querySelector('a')?.textContent).toBe('terms of service');
    expect(target.textContent).toContain('checked=false');
  });

  it('rejects unknown feature identifiers', () => {
    expect(() => checkboxLabelExample('CHEC-A02-F13')).toThrow(
      'Unknown checkbox label feature',
    );
  });
});
