import { selectDemo } from '../../lib/select-demo-kit.js';

const plans = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  {
    value: 'team',
    label: 'Team',
    disabled: true,
    disabledReason: 'Needs 3 seats',
  },
  { value: 'old', label: 'Legacy', disabled: true },
];

export default selectDemo(
  'SELE-A09-F07',
  'Disabled Option Styling and Reasons',
  'Disabled options cannot be chosen and can say why.',
  {
    attributes: [['label', 'Plan']],
    options: plans,
    actions: {
      'reason inline': (el) => (el.disabledReasonDisplay = 'inline'),
      'reason tooltip': (el) => (el.disabledReasonDisplay = 'tooltip'),
      focusable: (el) => (el.disabledFocusMode = 'focusable'),
      skip: (el) => (el.disabledFocusMode = 'skip'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
