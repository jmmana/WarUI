import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F01',
  'Selection and favourites',
  'Select and favourite images; the selection is readable.',
  {
    attributes: [['editable', true]],
    setup: async ({ s, log, button }) => {
      button('Selection', async () => {
        await s.updateComplete;
        log(s.selection.map((i) => i.alt).join() || 'nothing selected');
      });
    },
    code: 'button(\'Selection\', async () => { await s.updateComplete; log(s.selection.map((i) => i.alt).join() || "nothing selected"); });',
  },
);
