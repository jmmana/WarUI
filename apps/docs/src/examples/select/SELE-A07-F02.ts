import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F02',
  'Group by function',
  'Names are grouped by first letter.',
  {
    options: [
      { label: 'Ada' },
      { label: 'Alan' },
      { label: 'Barbara' },
      { label: 'Grace' },
    ],
    props: { groupBy: (o: { label: string }) => o.label[0] },
  },
);
