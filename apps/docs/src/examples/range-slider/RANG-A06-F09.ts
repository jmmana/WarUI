import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F09',
  'Live data streaming',
  'Streamed values are throttled and can be paused.',
  {
    attributes: [
      ['label', 'Live window'],
      ['value', '20,40'],
      ['throttle', '400'],
    ],
    setup: ({ s, log, button }) => {
      let tick = 0;
      button('Stream 20 updates', () => {
        for (let i = 0; i < 20; i++)
          setTimeout(() => {
            tick += 2;
            s.stream([tick % 60, (tick % 60) + 20]);
          }, i * 50);
      });
      button('Pause / resume', () => {
        s.paused = !s.paused;
        log(`paused: ${s.paused}`);
      });
    },
    code: "let tick = 0;\nbutton('Stream 20 updates', () => { for (let i = 0; i < 20; i++) setTimeout(() => { tick += 2; s.stream([tick % 60, (tick % 60) + 20]); }, i * 50); });\nbutton('Pause / resume', () => { s.paused = !s.paused; log(`paused: ${s.paused}`); });",
  },
);
