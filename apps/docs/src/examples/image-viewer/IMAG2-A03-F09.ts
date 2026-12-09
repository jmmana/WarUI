import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F09',
  'Sorting and filtering',
  'Sort by name, date or rating and filter by words.',
  {
    setup: async ({ s, log, button }) => {
      button('name', () => {
        s.sort = 'name';
      });
      button('date', () => {
        s.sort = 'date';
      });
      button('none', () => {
        s.sort = '';
      });
      button('Filter: sea', () => {
        s.filter = 'sea';
      });
      button('All', () => {
        s.filter = '';
      });
      button('Order', async () => {
        await s.updateComplete;
        log(s.shown.map((i) => i.alt).join());
      });
    },
    code: "button('name', () => { s.sort = 'name'; });\nbutton('date', () => { s.sort = 'date'; });\nbutton('none', () => { s.sort = ''; });\nbutton('Filter: sea', () => { s.filter = 'sea'; });\nbutton('All', () => { s.filter = ''; });\nbutton('Order', async () => { await s.updateComplete; log(s.shown.map((i) => i.alt).join()); });",
  },
);
