import { describe, expect, it } from 'vitest';
import { alertI18nExample } from './alert-i18n-example.js';

describe('WarAlert A09 live examples', () => {
  it('ALER-A09-F01..F12 render a working alert', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A09-F${String(i).padStart(2, '0')}`;
      const example = alertI18nExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(document.querySelector('war-alert')).not.toBeNull();
      document.body.replaceChildren();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertI18nExample('ALER-A09-F13')).toThrow('Unknown alert');
  });
});
