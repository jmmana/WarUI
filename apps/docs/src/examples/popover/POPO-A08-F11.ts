import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F11',
  'Scoped theming and inheritance',
  'A popover follows the theme of the region it lives in.',
  {
    attributes: [['content', 'Inherited']],
    setup: ({ pop, stage, el }) => {
      const region = el('div', '', {
        'data-war-theme': 'dark',
        style: 'padding:1rem;--war-popover-radius:0',
      });
      region.append(pop);
      stage.append(region);
    },
    code: "const region = el('div', '', { 'data-war-theme': 'dark', style: 'padding:1rem;--war-popover-radius:0' });\nregion.append(pop);\nstage.append(region);",
  },
);
