import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F06',
  'Scroll and resize tracking',
  'Scroll the box: follow, or close on scroll.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ drop, stage, log, button, el }) => {
      const box = el('div', '', {
        style:
          'block-size:8rem;overflow:auto;inline-size:100%;border:1px solid',
      });
      const inner = el('div', '', {
        style: 'block-size:24rem;display:grid;place-content:center',
      });
      inner.append(drop);
      box.append(inner);
      stage.append(box);
      button('Close on scroll', () => {
        drop.closeOnScroll = !drop.closeOnScroll;
        log(`closeOnScroll ${drop.closeOnScroll}`);
      });
      button('Freeze', () => {
        drop.followScroll = !drop.followScroll;
        log(`follow ${drop.followScroll}`);
      });
    },
    code: "const box = el('div', '', { style: 'block-size:8rem;overflow:auto;inline-size:100%;border:1px solid' });\nconst inner = el('div', '', { style: 'block-size:24rem;display:grid;place-content:center' });\ninner.append(drop);\nbox.append(inner);\nstage.append(box);\nbutton('Close on scroll', () => { drop.closeOnScroll = !drop.closeOnScroll; log(`closeOnScroll ${drop.closeOnScroll}`); });\nbutton('Freeze', () => { drop.followScroll = !drop.followScroll; log(`follow ${drop.followScroll}`); });",
  },
);
