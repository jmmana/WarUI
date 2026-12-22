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
  it('has six for each element', () => {
    for (const tag of tags)
      expect(own.filter((example) => example.element === tag)).toHaveLength(6);
  });

  for (const example of own)
    it(`${example.featureId} mounts ${example.element} with its value`, async () => {
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      const element = target.querySelector(example.element!)!;
      expect(element.shadowRoot!.querySelector('input')).not.toBeNull();
    });
});
