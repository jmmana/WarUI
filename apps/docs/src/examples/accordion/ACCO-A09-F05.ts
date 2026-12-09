import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F05',
  title: 'Matching options',
  expected:
    'Case, accents, whole words, match mode, debounce and minimum length change how the query matches.',
  controls: [
    check('case', 'Case sensitive'),
    check('diacritics', 'Ignore diacritics', true),
    check('word', 'Whole word'),
    choice('match', 'Match mode', 'contains', [
      'contains',
      'startsWith',
      'allTerms',
      'anyTerm',
    ]),
    {
      name: 'debounce',
      label: 'Debounce (ms)',
      type: 'number',
      default: 200,
      min: 0,
      max: 1000,
    },
    {
      name: 'min',
      label: 'Minimum length',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
  ],
  attributes: (v) => [
    ['searchable', true],
    ['search-scope', 'both'],
    ['highlight-matches', true],
    ['match-mode', String(v.match)],
    ['search-debounce', String(v.debounce)],
    ['min-search-length', String(v.min)],
    ...(v.case ? ([['case-sensitive', true]] as const) : []),
    ...(v.diacritics ? ([['ignore-diacritics', true]] as const) : []),
    ...(v.word ? ([['whole-word', true]] as const) : []),
  ],
  markup: () => searchFaq(8),
  setup: (accordion, _v, log, button) => {
    reportFilter(accordion, log);
    queryButtons(accordion, button, ['cafe', 'resume', 'API', 'art']);
  },
});
