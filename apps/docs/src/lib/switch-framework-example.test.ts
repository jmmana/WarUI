import { afterEach, describe, expect, it } from 'vitest';
import { switchFrameworkExample } from './switch-framework-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarSwitch A10 live examples', () => {
  it('SWIT-A10-F01..F12 render a working switch with its controls', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A10-F${String(i).padStart(2, '0')}`;
      const example = switchFrameworkExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(target.querySelector('war-switch')).not.toBeNull();
      for (const button of target.querySelectorAll('button')) button.click();
      target.remove();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchFrameworkExample('SWIT-A10-F13')).toThrow(
      'Unknown switch',
    );
  });
});
