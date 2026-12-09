import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F07',
  'Error boundaries and recovery',
  'A failing adapter or handler is contained; the element reports it and keeps working.',
  {
    setup: async ({ s, log, button }) => {
      button('Broken comparator', async () => {
        s.comparator = () => {
          throw new Error('boom');
        };
        await s.compare();
        await new Promise((done) => setTimeout(done, 10));
        s.setPosition(60);
        log(`still works: position ${s.position}`);
      });
    },
    code: "button('Broken comparator', async () => { s.comparator = () => { throw new Error('boom'); }; await s.compare(); await new Promise((done) => setTimeout(done, 10)); s.setPosition(60); log(`still works: position ${s.position}`); });",
  },
);
