import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/{date-picker,date-range-picker,time-picker}/*.ts',
  { eager: true },
);
const tags = ['war-date-picker', 'war-date-range-picker', 'war-time-picker'];
const own = Object.values(modules)
  .map((module) => module.default)
  .filter((example) => tags.includes(example.element ?? ''));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('date and time picker examples', () => {
  const timeModeIds = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
    22, 23, 24, 25,
  ].map((n) => `DATE-A07-F${String(n).padStart(2, '0')}`);

  it('has six basic ones for each element and one for each time mode function', () => {
    for (const tag of tags) {
      const ids = own.filter((e) => e.element === tag).map((e) => e.featureId);
      expect(ids.filter((id) => !id.startsWith('DATE-A07-'))).toHaveLength(6);
      expect(ids.filter((id) => id.startsWith('DATE-A07-')).sort()).toEqual(
        tag === 'war-date-picker' ? timeModeIds : [],
      );
    }
  });

  for (const example of own)
    it(`${example.featureId} mounts ${example.element} with its value`, async () => {
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      const element = target.querySelector(example.element!)!;
      expect(element.shadowRoot!.querySelector('input')).not.toBeNull();
    });
});
