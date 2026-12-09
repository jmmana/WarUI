import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F13',
  'Duplicate Value Detection',
  'Two options share the value p-2. Choose what happens.',
  {
    attributes: [['label', 'Product']],
    options: [
      { value: 'p-1', label: 'Lamp' },
      { value: 'p-2', label: 'Chair (catalogue)' },
      { value: 'p-2', label: 'Chair (warehouse)' },
    ],
    events: ['war-source-error'],
    state: (el) => `policy: ${String(el.duplicatePolicy ?? 'warn')}`,
    actions: Object.fromEntries(
      ['warn', 'keep-first', 'keep-last', 'throw'].map((policy) => [
        policy,
        (el: { duplicatePolicy?: unknown }) => (el.duplicatePolicy = policy),
      ]),
    ),
  },
);
