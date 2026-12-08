import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F18',
  'Query-aware action item',
  'Type a new word: a command appears, and the option it returns is selected.',
  {
    attributes: [multi, ['label', 'Tags'], ['searchable', true]],
    options: ['bug', 'docs', 'feature'],
    props: {
      actionItems: [
        {
          id: 'add',
          label: (query: string) => `Add tag "${query}"`,
          visible: (query: string, found: { exact: boolean }) =>
            query !== '' && !found.exact,
          handler: (context: { query: string }) => context.query,
        },
      ],
    },
    events: ['war-action'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
