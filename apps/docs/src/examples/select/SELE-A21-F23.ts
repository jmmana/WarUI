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
  'SELE-A21-F23',
  'Search with unavailable options',
  'Hidden options never match; disabled ones can be left out.',
  {
    options: plans,
    attributes: [['searchable', true]],
    props: { isOptionHidden: (o: { value: string }) => o.value === 'legacy' },
    actions: {
      'exclude disabled': (el) => (el.searchExcludesDisabled = true),
      'include disabled': (el) => (el.searchExcludesDisabled = false),
    },
  },
);
