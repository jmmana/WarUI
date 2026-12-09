import { selectDemo } from '../../lib/select-demo-kit.js';

const all = ['Boston', 'Medellín', 'York'];

export default selectDemo(
  'SELE-A04-F15',
  'Orphaned Selection Policy',
  'Remove the chosen city from the options and see what happens to the selection.',
  {
    attributes: [['label', 'City']],
    options: all,
    props: {
      value: 'Boston',
      orphanPolicy: 'keep',
      orphanFallbackValue: 'York',
    },
    events: ['war-selection-orphaned', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Remove Boston': (el) => (el.options = all.filter((c) => c !== 'Boston')),
      'Restore the list': (el) => (el.options = all),
      'Policy: keep': (el) => (el.orphanPolicy = 'keep'),
      'Policy: clear': (el) => (el.orphanPolicy = 'clear'),
      'Policy: fallback York': (el) => (el.orphanPolicy = 'fallback'),
      'Choose Boston': (el) => el.setValue('Boston'),
    },
  },
);
