import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F10',
  'Reduced motion',
  'With reduced motion, layout transitions are switched off.',
  {
    attributes: [['animate', true]],
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.pane')!)
            .transitionDuration,
        );
      button('Full motion', async () => {
        s.motion = 'full';
        await s.updateComplete;
        read();
      });
      button('Reduced', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(getComputedStyle(s.shadowRoot!.querySelector('.pane')!).transitionDuration);\nbutton('Full motion', async () => { s.motion = 'full'; await s.updateComplete; read(); });\nbutton('Reduced', async () => { s.motion = 'reduce'; await s.updateComplete; read(); });",
  },
);
