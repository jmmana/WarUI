import { describe, expect, it } from 'vitest';
import { alertLayoutExample } from './alert-layout-example.js';

describe('WarAlert A05 live examples', () => {
  it('ALER-A05-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A05-F${String(i).padStart(2, '0')}`;
      const example = alertLayoutExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertLayoutExample('ALER-A05-F13')).toThrow('Unknown alert');
  });
});
