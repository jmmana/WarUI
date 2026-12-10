import {
  warMegaMenuExample,
  slider,
  wait,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F02',
  'Overflow of top-level items',
  'Moves items that do not fit into a more menu, measuring the available width, with priorities for which stay visible, and no wrapping to a second line. The more menu opens a panel.',
  {
    attributes: [['overflow', 'more']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      slider(demo, 'Width px', 200, 800, 800, (n) => {
        s.style.inlineSize = `${n}px`;
        void wait(120).then(() =>
          log(
            `${n}px: shown ${s.getState().visible.join(', ')} | in More ${s.getState().overflow.join(', ') || '-'}`,
          ),
        );
      });
      button('Open More', async () => {
        s.style.inlineSize = '320px';
        await wait(150);
        s.toggle('__more');
        await s.updateComplete;
        log(
          'More: ' +
            [...s.shadowRoot!.querySelectorAll('.panel .link')]
              .map((l) => l.textContent?.trim())
              .join(', '),
        );
      });
    },
    code: "slider(demo, 'Width px', 200, 800, 800, (n) => { s.style.inlineSize = `${n}px`; void wait(120).then(() => log(`${n}px: shown ${s.getState().visible.join(', ')} | in More ${s.getState().overflow.join(', ') || '-'}`)); });\nbutton('Open More', async () => { s.style.inlineSize = '320px'; await wait(150); s.toggle('__more'); await s.updateComplete; log('More: ' + [...s.shadowRoot!.querySelectorAll('.panel .link')].map((l) => l.textContent?.trim()).join(', ')); });",
  },
);
