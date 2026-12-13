import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F08',
  'Safe-area and notch awareness',
  'safeArea pads the masonry by the safe-area insets so cards stay clear of notches and rounded corners.',
  {
    attributes: [
      ['safe-area', ''],
      ['safe-area-padding', '8'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`safeArea=${s.safeArea}, extra=${s.safeAreaPadding}px`);
      button('More padding', () => {
        s.safeAreaPadding = 24;
        log('extra=24px');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`safeArea=${s.safeArea}, extra=${s.safeAreaPadding}px`);\nbutton('More padding', () => { s.safeAreaPadding = 24; log('extra=24px'); });",
  },
);
