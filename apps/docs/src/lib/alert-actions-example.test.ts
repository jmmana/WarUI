import { describe, expect, it } from 'vitest';
import { alertActionsExample } from './alert-actions-example.js';

describe('WarAlert A04 live examples', () => {
  it('ALER-A04-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A04-F${String(i).padStart(2, '0')}`;
      const example = alertActionsExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertActionsExample('ALER-A04-F13')).toThrow('Unknown alert');
  });
});
