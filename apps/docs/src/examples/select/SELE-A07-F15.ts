import { selectNestGroups } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F15',
  'Multi-level grouping by multiple accessors',
  'Region then city nested groups from a flat list.',
  {
    attributes: [['label', 'Multi-level grouping by multiple accessors']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectNestGroups(
          [
            { r: 'EU', c: 'Paris' },
            { r: 'EU', c: 'Rome' },
            { r: 'US', c: 'Austin' },
          ],
          [(x) => x.r, (x) => x.c],
        ).map((n) => [n.group, n.children.map((c) => c.group)]),
      ),
  },
);
