import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F08',
  'Dirty, touched and pristine flags',
  'dirty, touched and pristine follow what the user does.',
  {
    setup: ({ s, log, button }) => {
      const flags = () =>
        log({ dirty: s.dirty, touched: s.touched, pristine: s.pristine });
      s.addEventListener('war-change', flags);
      button('Read flags', flags);
      button('markPristine()', () => {
        s.markPristine();
        flags();
      });
    },
    code: "const flags = () => log({ dirty: s.dirty, touched: s.touched, pristine: s.pristine });\ns.addEventListener('war-change', flags);\nbutton('Read flags', flags);\nbutton('markPristine()', () => { s.markPristine(); flags(); });",
  },
);
