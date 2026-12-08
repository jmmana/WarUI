import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F12',
  'Interaction events and cancelation',
  'Events log in order and war-before-change can cancel a commit.',
  {
    setup: ({ s, log, button }) => {
      for (const type of ['war-input-start', 'war-input', 'war-input-end'])
        s.addEventListener(type, () => log(type));
      let block = false;
      s.addEventListener('war-before-change', (event) => {
        if (block) {
          event.preventDefault();
          log('change cancelled');
        }
      });
      button('Toggle cancel', () => {
        block = !block;
        log(`cancel: ${block}`);
      });
    },
    code: "for (const type of ['war-input-start', 'war-input', 'war-input-end']) s.addEventListener(type, () => log(type));\nlet block = false;\ns.addEventListener('war-before-change', (event) => { if (block) { event.preventDefault(); log('change cancelled'); } });\nbutton('Toggle cancel', () => { block = !block; log(`cancel: ${block}`); });",
  },
);
