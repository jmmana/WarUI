import type { Example } from '../../lib/examples';
import { commandSources, mountCommandDemo } from '../../lib/command-palette-demo';
import { editorCommands } from '../../lib/command-palette-data';

const example: Example = {
  featureId: 'COMM-A04-F01',
  title: 'Default substring matching with case folding',
  description:
    'With no matching options, the query is matched as a case-insensitive substring of each item title. This is the baseline for every other strategy.',
  expectedBehavior:
    'Any item whose title contains the query anywhere is shown, regardless of case. With caseSensitive on, "SAVE" matches nothing in the sample data. A whitespace-only query counts as empty, regex characters such as ".*(" are matched literally, and the result counter updates live.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'items',
      type: '{ id: string; title: string }[]',
      description: 'Commands to search. The title is matched.',
    },
    {
      kind: 'property',
      name: 'matchStrategy',
      type: "'substring' | 'prefix'",
      description: "Matching strategy. Default 'substring'.",
    },
    {
      kind: 'property',
      name: 'caseSensitive',
      type: 'boolean',
      description: 'Match case exactly. Default false.',
    },
    {
      kind: 'property',
      name: 'query',
      type: 'string',
      description: 'The typed text. Whitespace-only counts as empty.',
    },
    {
      kind: 'event',
      name: 'onResultsChange',
      type: '(change: { query, ids, totalMatches, rendered, hidden }) => void',
      description: 'Called once per query with the ordered result ids.',
    },
  ],
  controls: [
    { name: 'caseSensitive', label: 'caseSensitive', type: 'checkbox', default: false },
  ],
  sources: commandSources('{ caseSensitive: false }'),
  render(target, values) {
    mountCommandDemo(target, {
      label: 'Search editor commands',
      items: editorCommands,
      presets: ['save', 'SAVE', 'ave'],
      options: { caseSensitive: values.caseSensitive === true },
    });
  },
};

export default example;