import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A01-F05',
  'Multi-row stacked toolbar',
  'Rows above and below the toolbar.',
  {
    attributes: [['position', 'sticky']],
    setup: ({ bar, el }) => {
      bar.append(
        el('small', 'Status: all systems normal', { slot: 'top-bar' }),
        el('small', 'Filters: none', { slot: 'bottom-bar' }),
      );
    },
    code: "bar.append(el('small', 'Status: all systems normal', { slot: 'top-bar' }), el('small', 'Filters: none', { slot: 'bottom-bar' }));",
  },
);
