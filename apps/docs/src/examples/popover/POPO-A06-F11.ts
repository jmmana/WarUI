import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F11',
  'Part and variable customisation',
  'A page style sheet restyles the panel and heading through parts.',
  {
    attributes: [['heading', 'Branded']],
    setup: ({ pop, stage, el }) => {
      pop.classList.add('popo-parts');
      stage.append(
        el(
          'style',
          '.popo-parts::part(panel){border-width:3px;border-color:var(--war-color-primary)} .popo-parts::part(heading){text-transform:uppercase}',
        ),
      );
    },
    code: "pop.classList.add('popo-parts');\nstage.append(el('style', '.popo-parts::part(panel){border-width:3px;border-color:var(--war-color-primary)} .popo-parts::part(heading){text-transform:uppercase}'));",
  },
);
