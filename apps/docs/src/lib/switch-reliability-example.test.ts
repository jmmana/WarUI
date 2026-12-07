import { afterEach, describe, expect, it } from 'vitest';
import { switchReliabilityExample } from './switch-reliability-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarSwitch A11 live examples', () => {
  it('SWIT-A11-F01..F12 render a working switch with its controls', async () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A11-F${String(i).padStart(2, '0')}`;
      const example = switchReliabilityExample(id);
      expect(example.featureId).toBe(id);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(target.querySelector('war-switch')).not.toBeNull();
      for (const button of target.querySelectorAll('button')) button.click();
      target.remove();
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchReliabilityExample('SWIT-A11-F13')).toThrow(
      'Unknown switch',
    );
  });
});
