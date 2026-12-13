import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F01',
  "Plain JavaScript custom element",
  "Works from markup or script, with attributes mapped to typed properties.",
  {
    props: {},
    run: async ({ s, fake }) => {
      const el = document.createElement('war-audio-player');
      fake(el);
      el.setAttribute('skip-forward-seconds', '10');
      el.setAttribute('show-skip-buttons', '');
      el.setAttribute('volume', '0.5');
      document.body.append(el);
      await el.updateComplete;
      let plays = 0;
      el.addEventListener('war-play', () => plays++);
      await el.play();
    },
    code: "const el = document.createElement('war-audio-player');\nfake(el);\nel.setAttribute('skip-forward-seconds', '10');\nel.setAttribute('show-skip-buttons', '');\nel.setAttribute('volume', '0.5');\ndocument.body.append(el);\nawait el.updateComplete;\nlet plays = 0;\nel.addEventListener('war-play', () => plays++);\nawait el.play();",
  },
);
