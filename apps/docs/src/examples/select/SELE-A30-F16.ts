import { selectDemo } from '../../lib/select-demo-kit.js';

const call = (el: unknown) =>
  el as {
    removeRecentSearch(term: string): void;
    clearRecentSearches(): void;
    addRecentSearch(term: string): void;
  };

export default selectDemo(
  'SELE-A30-F16',
  'Managing recent searches',
  'Clear them from the list, or remove one term from code.',
  {
    attributes: [
      ['label', 'Customer'],
      ['searchable', true],
    ],
    options: ['Acme', 'Globex', 'Initech', 'Umbrella'],
    props: {
      recentSearchesMax: 5,
      recentSearches: ['glo', 'acme', 'ini'],
    },
    events: ['war-recent-searches-change'],
    actions: {
      'Open list': (el) => el.show(),
      'Remove "acme"': (el) => call(el).removeRecentSearch('acme'),
      'clearRecentSearches()': (el) => call(el).clearRecentSearches(),
      'Add "umb"': (el) => call(el).addRecentSearch('umb'),
    },
  },
);
