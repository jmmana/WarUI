import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F21',
  'Outside-click allowlist',
  'Clicks on the state line below do not close the list.',
  {
    options: cities,
    props: { outsideIgnore: ['[data-role=state]'] },
    state: () => 'Click here: the list stays open',
  },
);
