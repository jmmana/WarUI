import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F06',
  'Value with unit',
  'Edits a number together with a unit chosen from a list, such as kilograms or minutes, converting between units on request, and showing both in the display. The stored value can be normalised.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'number',
        value: 5,
        units: ['kilometer', 'meter'],
        unit: 'kilometer',
        unitFactors: { kilometer: 1000, meter: 1 },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const metres = await s.convertTo('meter');
        s.startEdit();
        await s.updateComplete;
        void metres;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 5, units: ['kilometer', 'meter'], unit: 'kilometer', unitFactors: { kilometer: 1000, meter: 1 } });
const metres = await s.convertTo('meter');
s.startEdit();
await s.updateComplete;`,
  },
);
