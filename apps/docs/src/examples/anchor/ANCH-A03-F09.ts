import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F09',
  'Scroll restoration and back button',
  'With restore-scroll, Back and Forward return to the section in the address.',
  {
    setup: ({ d, log }) => {
      d.restoreScroll = true;
      d.updateHash = true;
      d.historyMode = 'push';
      log('choose two links, then press the browser Back button');
    },
    code: "d.restoreScroll = true;\nd.updateHash = true;\nd.historyMode = 'push';\nlog('choose two links, then press the browser Back button');",
  },
);
