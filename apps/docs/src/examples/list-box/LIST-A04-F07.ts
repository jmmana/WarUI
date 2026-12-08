import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F07',
  'Inline editing of options',
  'Double-click an option (or press F2) to rename it in place.',
  {
    attributes: [
      ['label', 'Double-click to edit'],
      ['edit-on-double-click', true],
    ],
    setup: ({ s, log }) => {
      s.addEventListener('war-items-change', (event) =>
        log((event as CustomEvent<{ reason: string }>).detail.reason),
      );
    },
    code: "s.addEventListener('war-items-change', (event) => log((event as CustomEvent<{ reason: string }>).detail.reason));",
  },
);
