import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F03',
  'Incremental updates and animation',
  'Only the changed text node updates; the form state survives.',
  {
    attributes: [
      ['content', '0 updates'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button, el }) => {
      const input = el('input', '', { 'aria-label': 'Keeps its text' });
      pop.append(input);
      let count = 0;
      button('Update', () => {
        pop.content = `${++count} updates`;
        void pop.show();
      });
    },
    code: "const input = el('input', '', { 'aria-label': 'Keeps its text' });\npop.append(input);\nlet count = 0;\nbutton('Update', () => { pop.content = `${++count} updates`; void pop.show(); });",
  },
);
