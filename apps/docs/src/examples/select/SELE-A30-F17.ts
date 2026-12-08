import { selectDemo } from '../../lib/select-demo-kit.js';

const staff = Array.from({ length: 30 }, (_, i) => `Person ${i + 1}`);

export default selectDemo(
  'SELE-A30-F17',
  'Recently selected history section',
  'Choose a few people; reopening the list shows them first in a Recent section, most recent first.',
  {
    attributes: [
      ['label', 'Assignee'],
      ['show-recent', true],
      ['recent-limit', 3],
      ['recent-clearable', true],
      ['recent-storage-key', 'war-docs-recent-A30-F17'],
    ],
    options: staff,
    props: { recentStorage: 'memory' },
    state: (el) =>
      `recent: ${JSON.stringify(el.recentValues)} | value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Limit 3': (el) => (el.recentLimit = 3),
      'Limit 5': (el) => (el.recentLimit = 5),
      'Memory storage': (el) => (el.recentStorage = 'memory'),
      'Local storage': (el) => (el.recentStorage = 'local'),
    },
  },
);
