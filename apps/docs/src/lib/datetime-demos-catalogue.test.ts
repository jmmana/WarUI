import { afterEach, describe, expect, it } from 'vitest';
import { createCatalogueExample } from './datetime-demos-catalogue.js';

afterEach(() => document.body.replaceChildren());

describe('DATE-A25 examples', () => {
  it('render a picker with the catalogue on for every row', async () => {
    for (const n of ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '16', '17', '18', '19', '20', '21', '23', '24', '25', '26']) {
      const example = createCatalogueExample(`DATE-A25-F${n}`);
      const values = Object.fromEntries(example.controls.map((c) => [c.name, c.default]));
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, values);
      expect(target.querySelector('war-date-time-picker'), n).not.toBeNull();
    }
  });
});
