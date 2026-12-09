import { selectDemo } from '../../lib/select-demo-kit.js';

const money = ['COP', 'EUR', 'MXN', 'USD'];
const setup = { options: money, persistKey: 'war-docs-A30-F05' };

export default selectDemo(
  'SELE-A30-F05',
  'localStorage persistence adapter',
  'The choice survives a reload. The stored entry is shown below.',
  {
    attributes: [['label', 'Currency']],
    options: money,
    props: setup,
    state: (el) =>
      `value: ${JSON.stringify(el.getValue())} | stored: ${localStorage.getItem('war-docs-A30-F05') ?? 'nothing'}`,
    actions: {
      'Reload page': () => location.reload(),
      'Clear persisted state': (el) =>
        (
          el as unknown as { clearPersistedState(): void }
        ).clearPersistedState(),
    },
  },
);
