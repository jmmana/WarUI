import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F12',
  'Descriptions of change over time',
  'Summarises what changed since the last update in words, such as which menu panel changed and by how much, for users who cannot see the transition. The summary can be requested on demand.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Change something', () => {
        s.toggle(s.value === 'products' ? 'solutions' : 'products');
        log(s.describeChanges());
      });
      button('describeChanges()', () => log(s.describeChanges()));
    },
    code: "button('Change something', () => { s.toggle(s.value === 'products' ? 'solutions' : 'products'); log(s.describeChanges()); });\nbutton('describeChanges()', () => log(s.describeChanges()));",
  },
);
