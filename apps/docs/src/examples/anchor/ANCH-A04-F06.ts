import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F06',
  'Events and imperative API',
  'Events report ready and change; goTo, refresh and measure drive it.',
  {
    setup: async ({ d, log, button }) => {
      d.addEventListener('war-ready', (event) =>
        log(
          `ready with ${(event as CustomEvent<{ count: number }>).detail.count} links`,
        ),
      );
      button('refresh()', () => d.refresh());
      button('goTo("styling")', async () => log(await d.goTo('styling')));
    },
    code: "d.addEventListener('war-ready', (event) => log(`ready with ${(event as CustomEvent<{ count: number }>).detail.count} links`));\nbutton('refresh()', () => d.refresh());\nbutton('goTo(\"styling\")', async () => log(await d.goTo('styling')));",
  },
);
