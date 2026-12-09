import { describe, expect, it } from 'vitest';
import { alertPerformanceExample } from './alert-performance-example.js';

describe('WarAlert A11 live examples', () => {
  it('ALER-A11-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A11-F${String(i).padStart(2, '0')}`;
      const example = alertPerformanceExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertPerformanceExample('ALER-A11-F13')).toThrow(
      'Unknown alert',
    );
  });
});
