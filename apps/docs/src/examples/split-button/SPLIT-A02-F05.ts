import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F05',
  'Scroll container & ancestor clipping / overflow: hidden safety',
  'The menu uses the top layer, so a clipping ancestor cannot cut it.',
  {
    setup: ({ split, stage, el }) => {
      const clip = el('div', '', {
        style:
          'overflow:hidden;block-size:4rem;inline-size:16rem;border:1px dashed;padding:.75rem',
      });
      clip.append(split);
      stage.prepend(clip);
    },
    code: "const clip = el('div', '', { style: 'overflow:hidden;block-size:4rem;inline-size:16rem;border:1px dashed;padding:.75rem' });\nclip.append(split);\nstage.prepend(clip);",
  },
);
