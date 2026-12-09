import { afterEach, describe, expect, it } from 'vitest';
import { switchI18nExample } from './switch-i18n-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarSwitch A09 live examples', () => {
  it('SWIT-A09-F01..F12 render a working switch with its controls', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A09-F${String(i).padStart(2, '0')}`;
      const example = switchI18nExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(target.querySelector('war-switch')).not.toBeNull();
      for (const button of target.querySelectorAll('button')) button.click();
      target.remove();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchI18nExample('SWIT-A09-F13')).toThrow('Unknown switch');
  });
});
