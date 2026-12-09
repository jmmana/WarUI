import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F02',
  'Ratings and flags',
  'Rate with stars and set a flag.',
  {
    attributes: [['editable', true]],
    setup: async ({ s, log, button }) => {
      button('Flag as pick', () => s.mark({ flag: 'pick' }));
      button('Marks', async () => {
        await s.updateComplete;
        log(JSON.stringify(Object.values(s.marks)));
      });
    },
    code: "button('Flag as pick', () => s.mark({ flag: 'pick' }));\nbutton('Marks', async () => { await s.updateComplete; log(JSON.stringify(Object.values(s.marks))); });",
  },
);
