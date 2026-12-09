import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F06',
  'State attributes for styling',
  'data-war-orientation, data-war-sizes and data-war-dragging reflect the state.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          `orientation=${s.getAttribute('data-war-orientation')} sizes=${s.getAttribute('data-war-sizes')}`,
        );
      button('Read', read);
      button('Vertical', async () => {
        s.orientation = 'vertical';
        await new Promise((done) => setTimeout(done, 200));
        read();
      });
    },
    code: "const read = () => log(`orientation=${s.getAttribute('data-war-orientation')} sizes=${s.getAttribute('data-war-sizes')}`);\nbutton('Read', read);\nbutton('Vertical', async () => { s.orientation = 'vertical'; await new Promise((done) => setTimeout(done, 200)); read(); });",
  },
);
