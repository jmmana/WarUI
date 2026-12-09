import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F04',
  'Selective persistence keys',
  'Only the listed parts of the state are written. Add the search text and compare.',
  {
    attributes: [
      ['label', 'Tags'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: ['bug', 'docs', 'feature'],
    props: { persistKey: 'war-docs-A30-F04', persistAdapter: 'memory' },
    events: ['war-persist'],
    actions: {
      'Keys: value': (el) => (el.persistKeys = ['value']),
      'Keys: value, search, open': (el) =>
        (el.persistKeys = ['value', 'search', 'open']),
    },
  },
);
