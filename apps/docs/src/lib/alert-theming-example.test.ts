import { describe, expect, it } from 'vitest';
import { alertThemingExample } from './alert-theming-example.js';

describe('WarAlert A08 live examples', () => {
  it('ALER-A08-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A08-F${String(i).padStart(2, '0')}`;
      const example = alertThemingExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertThemingExample('ALER-A08-F13')).toThrow('Unknown alert');
  });
});
