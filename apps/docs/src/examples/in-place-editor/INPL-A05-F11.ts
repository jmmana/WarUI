import {
  warInPlaceEditorExample,
  field,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F11',
  'Geographic and map points',
  'Edits a location by search or by placing a pin on a small map, with coordinates and a formatted name, and shows a static preview in the display. Map loading is on demand.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'location', value: { lat: 4.5, lng: -74 } });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const draft = field(s).value;
        await typeInto(s, '91, 0');
        const bad = await s.save();
        await typeInto(s, '40.4, -3.7');
        await s.save();
        void draft;
        void bad;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'location', value: { lat: 4.5, lng: -74 } });
s.startEdit();
await s.updateComplete;
const draft = field(s).value;
await typeInto(s, '91, 0');
const bad = await s.save();
await typeInto(s, '40.4, -3.7');
await s.save();`,
  },
);
