import { describe, expect, it } from 'vitest';
import { alertFrameworkExample } from './alert-framework-example.js';

describe('WarAlert A10 live examples', () => {
  it('ALER-A10-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A10-F${String(i).padStart(2, '0')}`;
      const example = alertFrameworkExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertFrameworkExample('ALER-A10-F13')).toThrow(
      'Unknown alert',
    );
  });
});
