import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F07',
  'Annotations and markers',
  'Markers are named buttons over the images.',
  {
    setup: async ({ s, log, button }) => {
      button('Mark the sun', () =>
        s.addNote({ x: 77, y: 22, text: 'Sun becomes moon' }),
      );
      button('Notes', async () => {
        await s.updateComplete;
        log(s.notes.map((n) => n.text).join());
      });
    },
    code: "button('Mark the sun', () => s.addNote({ x: 77, y: 22, text: 'Sun becomes moon' }));\nbutton('Notes', async () => { await s.updateComplete; log(s.notes.map((n) => n.text).join()); });",
  },
);
