import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F10',
  'Nested popovers',
  'Open the parent, then its child. Escape closes the child first.',
  {
    attributes: [['heading', 'Parent']],
    setup: ({ pop, el }) => {
      const child = pop.cloneNode(false) as typeof pop;
      child.heading = 'Child';
      child.placement = 'right';
      child.content = 'Nested panel';
      child.append(el('button', 'Open child', { slot: 'trigger' }));
      pop.append(child);
    },
    code: "const child = pop.cloneNode(false) as typeof pop;\nchild.heading = 'Child';\nchild.placement = 'right';\nchild.content = 'Nested panel';\nchild.append(el('button', 'Open child', { slot: 'trigger' }));\npop.append(child);",
  },
);
