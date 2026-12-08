import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F10',
  'Custom templates and slots',
  'Your own content replaces the empty state and the tooltip.',
  {
    attributes: [['label', 'Slots']],
    setup: ({ s, el, make }) => {
      s.items = [];
      s.append(el('em', 'Add your first fruit.', { slot: 'empty' }));
      const tips = make({ label: 'Tooltip slot' });
      tips.items = [{ value: 'a', text: 'Hover me', tooltip: 'default' }];
      tips.append(el('strong', 'Your own tooltip', { slot: 'tooltip' }));
    },
    code: "s.items = [];\ns.append(el('em', 'Add your first fruit.', { slot: 'empty' }));\nconst tips = make({ label: 'Tooltip slot' });\ntips.items = [{ value: 'a', text: 'Hover me', tooltip: 'default' }];\ntips.append(el('strong', 'Your own tooltip', { slot: 'tooltip' }));",
  },
);
