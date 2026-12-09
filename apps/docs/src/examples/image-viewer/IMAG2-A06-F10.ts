import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F10',
  'Persisted view and preferences',
  'persist-key remembers where you were.',
  {
    attributes: [['persist-key', 'war-demo-view']],
    setup: ({ s, button, make }) => {
      button('Next', () => s.next());
      button('Reopen', () => {
        const again = make({ 'persist-key': 'war-demo-view' });
        again.label = 'Reopened';
      });
    },
    code: "button('Next', () => s.next());\nbutton('Reopen', () => { const again = make({ 'persist-key': 'war-demo-view' }); again.label = 'Reopened'; });",
  },
);
