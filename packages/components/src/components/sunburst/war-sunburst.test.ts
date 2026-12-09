import { afterEach, describe, expect, it } from 'vitest';
import { WarSunburst } from './war-sunburst.js';

const data = [
  {
    label: 'A',
    children: [{ label: 'a1', value: 3 }],
  },
  { label: 'B', value: 1 },
];

afterEach(() => document.body.replaceChildren());

describe('war-sunburst', () => {
  it('gives arcs angles that follow the values', async () => {
    const element = new WarSunburst();
    Object.assign(element, { data, noAnimation: true });
    document.body.append(element);
    await element.updateComplete;
    expect(element.getAngles()).toEqual({ A: 270, 'A/a1': 270, B: 90 });
    element.sweep = 180;
    await element.updateComplete;
    expect(element.getAngles()['B']).toBe(45);
    element.toggleCollapse('A');
    await element.updateComplete;
    expect(element.getItems().map((i) => i.key)).toEqual(['A', 'B']);
  });
});
