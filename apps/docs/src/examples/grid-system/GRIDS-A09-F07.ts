import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F07',
  'Error boundaries and recovery',
  'Contains errors from custom renderers, adapters, formatters and handlers so the component keeps working, shows a clear error state, reports to the host and offers retry. The last good view is kept.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Show an error', () => {
        s.error = 'Something broke';
      });
      button('retry()', () => {
        s.retry();
        log('error cleared: ' + (s.error === ''));
      });
    },
    code: "button('Show an error', () => { s.error = 'Something broke'; });\nbutton('retry()', () => { s.retry(); log('error cleared: ' + (s.error === '')); });",
  },
);
