import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F08',
  'Colour scales and categorical palettes',
  'palette colours the icons by top-level section.',
  {
    setup: ({ d }) => {
      d.items = d.items?.map((item) => ({ ...item, icon: '●' }));
      d.palette = [
        'var(--war-color-primary)',
        'var(--war-color-success)',
        'var(--war-color-danger)',
      ];
    },
    code: "d.items = d.items?.map((item) => ({ ...item, icon: '●' }));\nd.palette = ['var(--war-color-primary)', 'var(--war-color-success)', 'var(--war-color-danger)'];",
  },
);
