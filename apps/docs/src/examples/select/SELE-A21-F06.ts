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
  'SELE-A21-F06',
  'Reason display modes',
  'Show the reason as a tooltip, inline, both or not at all.',
  {
    options: plans,
    props: { disabledReasonDisplay: 'inline' },
    actions: {
      inline: (el) => (el.disabledReasonDisplay = 'inline'),
      tooltip: (el) => (el.disabledReasonDisplay = 'tooltip'),
      both: (el) => (el.disabledReasonDisplay = 'both'),
      none: (el) => (el.disabledReasonDisplay = 'none'),
    },
  },
);
