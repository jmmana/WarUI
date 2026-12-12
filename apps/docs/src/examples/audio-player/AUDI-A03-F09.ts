import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F09',
  "Bookmarks and shareable timestamp links",
  "Saves moments and builds links that start at a time.",
  {
    props: { syncUrlParam: 't' },
    run: async ({ s, F, make }) => {
      F.tick(12);
      s.addBookmark(undefined, 'Funny');
      history.replaceState(null, '', '?t=21');
      const other = await make({ syncUrlParam: 't' });
      history.replaceState(null, '', '/');
    },
    code: "\nF.tick(12);\ns.addBookmark(undefined, 'Funny');\nhistory.replaceState(null, '', '?t=21');\nconst other = await make({ syncUrlParam: 't' });\nhistory.replaceState(null, '', '/');\n",
  },
);
