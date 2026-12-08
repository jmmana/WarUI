import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F11',
  'Full-width block layout (fullWidth) & responsive stretching',
  'The control stretches to the width of its container.',
  {
    setup: ({ split, stage, el }) => {
      const box = el('div', '', {
        style:
          'inline-size:100%;resize:horizontal;overflow:auto;min-block-size:3rem',
      });
      split.fullWidth = true;
      box.append(split);
      stage.prepend(box);
    },
    code: "const box = el('div', '', { style: 'inline-size:100%;resize:horizontal;overflow:auto;min-block-size:3rem' });\nsplit.fullWidth = true;\nbox.append(split);\nstage.prepend(box);",
  },
);
