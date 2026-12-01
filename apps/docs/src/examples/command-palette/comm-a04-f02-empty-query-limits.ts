import type { Example } from '../../lib/examples';
import { commandSources, mountCommandDemo } from '../../lib/command-palette-demo';
import { generatedCommands, suggestedIds } from '../../lib/command-palette-data';

const example: Example = {
  featureId: 'COMM-A04-F02',
  title: 'Empty-query results and result limits',
  description:
    'Defines what the palette shows before the user types and caps how many results are rendered. Results are ranked first and then truncated.',
  expectedBehavior:
    'With an empty query the palette shows nothing, the first items in source order, or a curated list, depending on the mode. The number of rows never exceeds maxResults, and a "+N more" hint shows how many matches were hidden. totalMatches is computed before truncation.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'emptyQueryResults',
      type: "'none' | 'all' | string[]",
      description:
        "Results for an empty query: nothing, all items in source order, or the given ids in the given order. Default 'all'. Unknown ids are skipped.",
    },
    {
      kind: 'property',
      name: 'maxResults',
      type: 'number',
      description:
        'Maximum rendered results; a positive number or Infinity (default). Invalid values log a warning and use the default.',
    },
    {
      kind: 'event',
      name: 'onResultsChange',
      type: '(change: { query, ids, totalMatches, rendered, hidden }) => void',
      description: 'totalMatches is counted before truncation; rendered is the number of ids.',
    },
  ],
  controls: [
    {
      name: 'emptyQueryResults',
      label: 'emptyQueryResults',
      type: 'select',
      default: 'all',
      options: [
        { value: 'none', label: 'none' },
        { value: 'all', label: 'all' },
        { value: 'custom', label: 'custom list' },
      ],
    },
    { name: 'maxResults', label: 'maxResults', type: 'number', default: 20, min: 5, max: 100 },
    { name: 'unlimited', label: 'maxResults = Infinity', type: 'checkbox', default: false },
  ],
  sources: commandSources(
    "{ emptyQueryResults: 'all', maxResults: 20 }",
  ),
  render(target, values) {
    const mode = values.emptyQueryResults;
    mountCommandDemo(target, {
      label: 'Search commands',
      items: generatedCommands,
      presets: ['e', 'open', 'zzz'],
      options: {
        emptyQueryResults:
          mode === 'none' ? 'none' : mode === 'custom' ? suggestedIds : 'all',
        maxResults: values.unlimited === true ? Infinity : Number(values.maxResults),
      },
    });
  },
};

export default example;