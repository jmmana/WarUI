import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F01',
  'Annotations: shapes and text',
  'Add rectangle and text notes over the image.',
  {
    setup: async ({ s, log, button }) => {
      button('Rectangle', () =>
        s.addNote({
          x: 0.55,
          y: 0.1,
          width: 0.25,
          height: 0.25,
          text: 'The sun',
        }),
      );
      button('Text note', () =>
        s.addNote({ x: 0.1, y: 0.7, text: 'Check this edge' }),
      );
      button('Notes', async () => {
        await s.updateComplete;
        log(
          Object.values(s.notes)
            .flat()
            .map((n) => n.text)
            .join(),
        );
      });
    },
    code: "button('Rectangle', () => s.addNote({ x: 0.55, y: 0.1, width: 0.25, height: 0.25, text: 'The sun' }));\nbutton('Text note', () => s.addNote({ x: 0.1, y: 0.7, text: 'Check this edge' }));\nbutton('Notes', async () => { await s.updateComplete; log(Object.values(s.notes).flat().map((n) => n.text).join()); });",
  },
);
