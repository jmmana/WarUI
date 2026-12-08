import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F05',
  'Exposed parts',
  'Style the panel and the arrow from outside.',
  {
    attributes: [
      ['arrow', true],
      ['arrow-size', '16'],
      ['content', 'Parts'],
    ],
    setup: ({ pop, stage, el }) => {
      pop.classList.add('popo-arrow');
      stage.append(
        el(
          'style',
          '.popo-arrow::part(panel){border-style:dashed} .popo-arrow::part(arrow){background:var(--war-color-primary)}',
        ),
      );
    },
    code: "pop.classList.add('popo-arrow');\nstage.append(el('style', '.popo-arrow::part(panel){border-style:dashed} .popo-arrow::part(arrow){background:var(--war-color-primary)}'));",
  },
);
