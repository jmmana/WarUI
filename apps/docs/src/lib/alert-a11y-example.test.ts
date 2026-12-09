import { describe, expect, it } from 'vitest';
import { alertA11yExample } from './alert-a11y-example.js';

describe('WarAlert A07 live examples', () => {
  it('ALER-A07-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A07-F${String(i).padStart(2, '0')}`;
      const example = alertA11yExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertA11yExample('ALER-A07-F13')).toThrow('Unknown alert');
  });
});
