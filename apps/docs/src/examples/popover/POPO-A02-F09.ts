import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F09',
  'Multiple popovers and coordination',
  'Only one popover of the group is open; moving between them skips the delay.',
  {
    attributes: [
      ['group', 'toolbar'],
      ['trigger', 'hover'],
      ['open-delay', '500'],
      ['skip-delay', '800'],
      ['content', 'First tool'],
    ],
    setup: ({ pop, stage, el }) => {
      const Other = pop.cloneNode(false) as typeof pop;
      Other.content = 'Second tool';
      Other.openDelay = 500;
      Other.append(el('button', 'Second tool', { slot: 'trigger' }));
      stage.append(Other);
    },
    code: "const Other = pop.cloneNode(false) as typeof pop;\nOther.content = 'Second tool';\nOther.openDelay = 500;\nOther.append(el('button', 'Second tool', { slot: 'trigger' }));\nstage.append(Other);",
  },
);
