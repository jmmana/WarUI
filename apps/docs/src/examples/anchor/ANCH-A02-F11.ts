import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F11',
  'Visited and read marks',
  'Sections you have passed are marked read and remembered.',
  {
    setup: ({ d, button }) => {
      d.trackRead = true;
      d.persistKey = 'docs-read';
      button('Read everything', () => {
        (d.container as HTMLElement).scrollTop = 100000;
      });
      button('Forget', () => d.resetRead());
    },
    code: "d.trackRead = true;\nd.persistKey = 'docs-read';\nbutton('Read everything', () => { (d.container as HTMLElement).scrollTop = 100000; });\nbutton('Forget', () => d.resetRead());",
  },
);
