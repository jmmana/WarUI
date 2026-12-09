import { selectDemo } from '../../lib/select-demo-kit.js';

const topics = ['News', 'Sports', 'Private'];
const setup = {
  options: topics,
  persistKey: 'war-docs-A30-F23',
  persistTtl: 60_000,
  persistExclude: (value: unknown) => value === 'Private',
};

export default selectDemo(
  'SELE-A30-F23',
  'Privacy controls: TTL, exclusions and opt-out',
  '"Private" is never stored, entries expire after 60 seconds and consent can be withdrawn.',
  {
    attributes: [['label', 'Topic']],
    options: topics,
    props: setup,
    state: (el) =>
      `value: ${JSON.stringify(el.getValue())} | stored: ${localStorage.getItem('war-docs-A30-F23') ?? 'nothing'}`,
    actions: {
      'Reload page': () => location.reload(),
      'Age the entry 2 minutes': () => {
        const key = 'war-docs-A30-F23';
        const found = JSON.parse(localStorage.getItem(key) ?? 'null') as {
          savedAt: number;
        } | null;
        if (found)
          localStorage.setItem(
            key,
            JSON.stringify({ ...found, savedAt: found.savedAt - 120_000 }),
          );
      },
      'Withdraw consent': (el) => (el.persistConsent = false),
      'Grant consent': (el) => (el.persistConsent = true),
    },
  },
);
