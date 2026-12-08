import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F06',
  'Addon alignment and sizing',
  'A shared addon width and alignment line up stacked groups.',
  {
    attributes: [
      ['label', 'Name'],
      ['prefix', 'Name'],
      ['addon-width', '7rem'],
      ['addon-align', 'start'],
    ],
    setup: ({ g, button, group }) => {
      const other = group({
        label: 'Surname',
        prefix: 'Surname',
        'addon-width': '7rem',
        'addon-align': 'start',
      });
      for (const align of ['start', 'center', 'end'] as const)
        button(align, () => (g.addonAlign = other.addonAlign = align));
    },
    code: "const other = group({ label: 'Surname', prefix: 'Surname', 'addon-width': '7rem', 'addon-align': 'start' });\nfor (const align of ['start', 'center', 'end'] as const) button(align, () => (g.addonAlign = other.addonAlign = align));",
  },
);
