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
  'SELE-A21-F02',
  'Disabled option focus mode',
  'Arrows skip disabled options, or reach them so the reason is read.',
  {
    options: plans,
    actions: {
      focusable: (el) => (el.disabledFocusMode = 'focusable'),
      skip: (el) => (el.disabledFocusMode = 'skip'),
    },
    events: ['war-selection-rejected', 'war-change'],
  },
);
