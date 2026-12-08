import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F05',
  'Exposed parts',
  'Style the panel, items and shortcuts.',
  {
    setup: ({ drop, stage, el }) => {
      drop.classList.add('drop-parts');
      stage.append(
        el(
          'style',
          '.drop-parts::part(panel){border-style:dashed} .drop-parts::part(item){font-style:italic} .drop-parts::part(shortcut){color:var(--war-color-primary)}',
        ),
      );
    },
    code: "drop.classList.add('drop-parts');\nstage.append(el('style', '.drop-parts::part(panel){border-style:dashed} .drop-parts::part(item){font-style:italic} .drop-parts::part(shortcut){color:var(--war-color-primary)}'));",
  },
);
