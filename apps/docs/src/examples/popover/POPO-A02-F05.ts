import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F05',
  'Scroll and resize following',
  'Scroll the box: the panel follows. Turn on close-on-scroll to dismiss instead.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, stage, log, button, el }) => {
      const box = el('div', '', {
        style:
          'block-size:8rem;overflow:auto;inline-size:100%;border:1px solid',
      });
      const inner = el('div', '', {
        style: 'block-size:24rem;display:grid;place-content:center',
      });
      inner.append(pop);
      box.append(inner);
      stage.append(box);
      button('Toggle close on scroll', () => {
        pop.closeOnScroll = !pop.closeOnScroll;
        void pop.hide();
        log(`closeOnScroll ${pop.closeOnScroll}`);
      });
    },
    code: "const box = el('div', '', { style: 'block-size:8rem;overflow:auto;inline-size:100%;border:1px solid' });\nconst inner = el('div', '', { style: 'block-size:24rem;display:grid;place-content:center' });\ninner.append(pop);\nbox.append(inner);\nstage.append(box);\nbutton('Toggle close on scroll', () => { pop.closeOnScroll = !pop.closeOnScroll; void pop.hide(); log(`closeOnScroll ${pop.closeOnScroll}`); });",
  },
);
