import { coreSources, renderMatchDemo } from '../../lib/match-demo.js';
import type { Example } from '../../lib/examples.js';

const items = [
  'RESTART-SVC',
  'Restart service',
  'STOP-SVC',
  'Stop service',
  'CLEAR-CACHE',
  'Clear cache',
];

const example: Example = {
  featureId: 'COMM-A04-F04',
  title: 'Exact match strategy',
  description:
    'The exact strategy matches only when the folded query equals the whole folded title. Partial queries return nothing. A trailing space is trimmed by default; with trim disabled it prevents a match, so trimming is recommended.',
  expectedBehavior:
    "'restart-svc' matches 'RESTART-SVC' only when caseSensitive is off. 'restart' matches nothing. With matchStrategy 'substring', 'restart' matches both restart commands. When nothing matches, the empty-state text is announced.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'strategy',
      type: "'exact' | 'substring' | ...",
      description: "Match strategy; 'exact' compares full folded strings.",
    },
    {
      kind: 'option',
      name: 'caseSensitive',
      type: 'boolean',
      description: 'Keeps case when comparing. Default false.',
    },
    {
      kind: 'option',
      name: 'ignoreDiacritics',
      type: 'boolean',
      description: 'Folds diacritics before comparing. Default false.',
    },
  ],
  controls: [
    {
      name: 'matchStrategy',
      label: 'matchStrategy',
      type: 'select',
      default: 'exact',
      options: [
        { value: 'substring', label: 'substring' },
        { value: 'exact', label: 'exact' },
      ],
    },
    {
      name: 'caseSensitive',
      label: 'caseSensitive',
      type: 'checkbox',
      default: false,
    },
    { name: 'query', label: 'query', type: 'text', default: 'restart-svc' },
  ],
  sources: coreSources(
    "['RESTART-SVC', 'Restart service', 'STOP-SVC']",
    "{ strategy: 'exact', caseSensitive: false }",
  ),
  render(target, values) {
    renderMatchDemo(
      target,
      items,
      {
        strategy: values.matchStrategy === 'substring' ? 'substring' : 'exact',
        caseSensitive: values.caseSensitive === true,
      },
      String(values.query),
    );
  },
};

export default example;