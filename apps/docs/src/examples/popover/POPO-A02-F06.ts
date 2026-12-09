import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F06',
  'Hidden anchor handling',
  'Open it and scroll the anchor out of the box: the panel hides with it and returns.',
  {
    attributes: [
      ['hide-when-detached', true],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, stage, el }) => {
      const box = el('div', '', {
        style:
          'block-size:7rem;overflow:auto;inline-size:100%;border:1px solid',
      });
      const inner = el('div', '', {
        style: 'block-size:30rem;padding-block-start:2rem;text-align:center',
      });
      inner.append(pop);
      box.append(inner);
      stage.append(box);
    },
    code: "const box = el('div', '', { style: 'block-size:7rem;overflow:auto;inline-size:100%;border:1px solid' });\nconst inner = el('div', '', { style: 'block-size:30rem;padding-block-start:2rem;text-align:center' });\ninner.append(pop);\nbox.append(inner);\nstage.append(box);",
  },
);
