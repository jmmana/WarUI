import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F07',
  'Pointer-free alternatives',
  'Entries can be reordered with Alt and the arrows as well as by dragging.',
  {
    setup: ({ d, log }) => {
      d.reorderable = true;
      d.closeOnSelect = false;
      d.addEventListener('war-reorder', (event) =>
        log((event as CustomEvent<{ ids: string[] }>).detail.ids),
      );
    },
    code: "d.reorderable = true;\nd.closeOnSelect = false;\nd.addEventListener('war-reorder', (event) => log((event as CustomEvent<{ ids: string[] }>).detail.ids));",
  },
);
