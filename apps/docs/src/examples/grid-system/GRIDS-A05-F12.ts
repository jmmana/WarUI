import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F12',
  'Descriptions of change over time',
  'Summarises what changed since the last update in words, such as which column changed and by how much, for users who cannot see the transition. The summary can be requested on demand.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Change something', () => {
        s.move(0, 1);
        log(s.describeChanges());
      });
      button('describeChanges()', () => log(s.describeChanges()));
    },
    code: "button('Change something', () => { s.move(0, 1); log(s.describeChanges()); });\nbutton('describeChanges()', () => log(s.describeChanges()));",
  },
);
