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
  'SELE-A21-F05',
  'Disabled reason tooltip',
  'Hover a disabled plan to read its reason.',
  {
    options: plans,
  },
);
