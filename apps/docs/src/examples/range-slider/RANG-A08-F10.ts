import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F10',
  'Custom templates and slots',
  'Your own content replaces the tooltip and the empty state.',
  {
    attributes: [
      ['label', 'Slots'],
      ['value', '20,80'],
      ['tooltip', 'always'],
    ],
    setup: ({ s, el, make }) => {
      const tip = el('strong', 'Your tooltip', { slot: 'tooltip' });
      s.append(tip);
      const empty = make({ label: 'Empty', min: '5', max: '5' });
      empty.append(el('em', 'Nothing to filter yet.', { slot: 'empty' }));
    },
    code: "const tip = el('strong', 'Your tooltip', { slot: 'tooltip' });\ns.append(tip);\nconst empty = make({ label: 'Empty', min: '5', max: '5' });\nempty.append(el('em', 'Nothing to filter yet.', { slot: 'empty' }));",
  },
);
