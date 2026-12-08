import { selectDemo } from '../../lib/select-demo-kit.js';

const plans = [
  { value: 'free', label: 'Free' },
  {
    value: 'pro',
    label: 'Pro',
    disabled: true,
    disabledReason: 'Needs a company account',
  },
  { value: 'team', label: 'Team' },
  {
    value: 'legacy',
    label: 'Legacy',
    disabled: true,
    disabledReason: 'No longer sold',
    hiddenReason: 'Retired',
  },
];

export default selectDemo(
  'SELE-A21-F01',
  'Per-option disabled flag',
  'A disabled option refuses the click and says why.',
  {
    options: plans,
    actions: {
      'toggle Pro': (el) =>
        (el.options = plans.map((p) =>
          p.value === 'pro'
            ? { ...p, disabled: !(el.options as typeof plans)[1]!.disabled }
            : p,
        )),
    },
    events: ['war-selection-rejected', 'war-change'],
  },
);
