import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F08',
  'Open on text selection',
  'Select any words of the paragraph; the popover appears at the selection and hides when it is cleared.',
  {
    attributes: [
      ['anchor', 'selection'],
      ['placement', 'top'],
    ],
    setup: ({ pop, anchor, stage, el }) => {
      anchor.remove();
      pop.content = 'Highlight or comment';
      stage.prepend(
        el(
          'p',
          'Select some words in this sentence to see the tools that belong to the selection.',
        ),
      );
    },
    code: "anchor.remove();\npop.content = 'Highlight or comment';\nstage.prepend(el('p', 'Select some words in this sentence to see the tools that belong to the selection.'));",
  },
);
