import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F07',
  'Safe offset / inset spacing from container/viewport edges (offset)',
  'offset keeps the dial away from the edges.',
  {
    setup: ({ d, stage, button, el }) => {
      const box = el('div', '', {
        style:
          'position:relative;inline-size:20rem;block-size:14rem;border:1px dashed',
      });
      stage.append(box);
      box.append(d);
      d.mode = 'anchored';
      d.dialPlacement = 'bottom-end';
      for (const offset of [4, 16, 40])
        button(`offset ${offset}`, () => {
          d.offset = offset;
        });
    },
    code: "const box = el('div', '', { style: 'position:relative;inline-size:20rem;block-size:14rem;border:1px dashed' });\nstage.append(box);\nbox.append(d);\nd.mode = 'anchored';\nd.dialPlacement = 'bottom-end';\nfor (const offset of [4, 16, 40])\n  button(`offset ${offset}`, () => { d.offset = offset; });",
  },
);
