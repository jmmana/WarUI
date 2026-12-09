import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F24',
  'Cross-tab synchronisation',
  'Open this page in a second tab: a choice made in one appears in the other.',
  {
    attributes: [['label', 'Status']],
    options: ['Available', 'Busy', 'Away'],
    props: { persistKey: 'war-docs-A30-F24', syncTabs: true },
    events: ['war-state-restore'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
