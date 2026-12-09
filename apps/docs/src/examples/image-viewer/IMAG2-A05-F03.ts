import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F03',
  'Tags and keywords',
  'Tags added by users are searched by the filter.',
  {
    attributes: [['info', true]],
    setup: ({ s, button }) => {
      button('Tag: holiday', () => s.mark({ tags: ['holiday'] }));
      button('Find holiday', () => {
        s.filter = 'holiday';
      });
      button('All', () => {
        s.filter = '';
      });
    },
    code: "button('Tag: holiday', () => s.mark({ tags: ['holiday'] }));\nbutton('Find holiday', () => { s.filter = 'holiday'; });\nbutton('All', () => { s.filter = ''; });",
  },
);
