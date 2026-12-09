import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F10',
  'Named areas',
  'Describes the layout as a picture of named areas that items attach to. Invalid maps are reported.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      await s.updateComplete;
      s.replaceChildren(
        ...[
          ['Header', 'header'],
          ['Navigation', 'nav'],
          ['Main', 'main'],
          ['Footer', 'footer'],
        ].map(([t, a]) => el('div', t!, { 'data-area': a!, 'data-key': a! })),
      );
      s.areas = ['header header', 'nav main', 'footer footer'];
      s.template = '10rem 1fr';
      button('Stack the areas', () => {
        s.areas = ['header', 'nav', 'main', 'footer'];
        s.template = '1fr';
        log('areas: ' + s.areas.join(' / '));
      });
      button('Side by side', () => {
        s.areas = ['header header', 'nav main', 'footer footer'];
        s.template = '10rem 1fr';
        log('areas: ' + s.areas.join(' / '));
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren(...[['Header', 'header'], ['Navigation', 'nav'], ['Main', 'main'], ['Footer', 'footer']].map(([t, a]) => el('div', t!, { 'data-area': a!, 'data-key': a! })));\ns.areas = ['header header', 'nav main', 'footer footer'];\ns.template = '10rem 1fr';\nbutton('Stack the areas', () => { s.areas = ['header', 'nav', 'main', 'footer']; s.template = '1fr'; log('areas: ' + s.areas.join(' / ')); });\nbutton('Side by side', () => { s.areas = ['header header', 'nav main', 'footer footer']; s.template = '10rem 1fr'; log('areas: ' + s.areas.join(' / ')); });",
  },
);
