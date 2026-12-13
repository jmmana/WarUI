import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F09',
  'Safe areas and keyboard avoidance',
  'safe-areas keeps panes clear of notches, keyboard-avoidance follows visualViewport so the on-screen keyboard does not cover them, and safe-area-offset adds pixels on top.',
  {
    attributes: [
      ['safe-areas', true],
      ['keyboard-avoidance', true],
    ],
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          `keyboard ${s.keyboardInset()}px, offset ${s.safeAreaOffset}px, panes ${s.getState().pixels.join(' | ')} px`,
        );
      button('Read insets', report);
      button('safe-area-offset 24px', async () => {
        s.safeAreaOffset = 24;
        await s.updateComplete;
        report();
      });
      button('Turn avoidance off', async () => {
        s.keyboardAvoidance = false;
        await s.updateComplete;
        report();
      });
    },
    code: '<war-splitter safe-areas keyboard-avoidance safe-area-offset="24"></war-splitter>',
  },
);
