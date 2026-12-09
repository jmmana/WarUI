import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F10',
  'Error and empty-state accessibility',
  'Empty states, loading states and error messages are properly labelled and announced so that assistive-technology users understand why content is missing.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      button('Loading', () => {
        s.loading = true;
        s.error = '';
      });
      button('Error', () => {
        s.loading = false;
        s.error = 'The cards could not be loaded.';
      });
      button('Retry', () => {
        s.retry();
      });
      button('Empty', () => {
        s.loading = false;
        s.error = '';
        for (const c of [...s.children]) c.remove();
      });
    },
    code: "await s.updateComplete;\nbutton('Loading', () => { s.loading = true; s.error = ''; });\nbutton('Error', () => { s.loading = false; s.error = 'The cards could not be loaded.'; });\nbutton('Retry', () => { s.retry(); });\nbutton('Empty', () => { s.loading = false; s.error = ''; for (const c of [...s.children]) c.remove(); });",
  },
);
