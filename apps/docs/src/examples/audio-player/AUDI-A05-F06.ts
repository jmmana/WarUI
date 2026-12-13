import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F06',
  "Custom action slots",
  "Slots before and after the controls and beside the title.",
  {
    props: {},
    run: async ({ s, u, q }) => {
      const mark = document.createElement('span');
      mark.slot = 'actions-end';
      s.append(mark);
      await u();
      const slot = q('slot[name="actions-end"]') as HTMLSlotElement;
    },
    code: "const mark = document.createElement('span');\nmark.slot = 'actions-end';\ns.append(mark);\nawait u();\nconst slot = q('slot[name=\"actions-end\"]') as HTMLSlotElement;",
  },
);
