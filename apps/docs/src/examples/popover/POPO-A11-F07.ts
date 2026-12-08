import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F07',
  'Error boundaries and recovery',
  'The first load fails; Retry recovers.',
  {
    setup: ({ pop }) => {
      let tries = 0;
      pop.loadContent = () =>
        tries++
          ? Promise.resolve('Recovered')
          : Promise.reject(new Error('offline'));
    },
    code: "let tries = 0;\npop.loadContent = () => (tries++ ? Promise.resolve('Recovered') : Promise.reject(new Error('offline')));",
  },
);
