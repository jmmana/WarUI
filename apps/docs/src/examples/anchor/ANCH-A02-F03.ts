import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F03',
  'Custom scroll container',
  'container is the element that scrolls; here it is the article, not the page.',
  {
    setup: ({ d, log, button }) => {
      button('Read the container', () =>
        log((d.container as HTMLElement).tagName),
      );
    },
    code: "button('Read the container', () => log((d.container as HTMLElement).tagName));",
  },
);
