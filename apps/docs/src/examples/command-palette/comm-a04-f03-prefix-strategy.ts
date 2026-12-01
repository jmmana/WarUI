import type { Example } from '../../lib/examples';
import { commandSources, mountCommandDemo } from '../../lib/command-palette-demo';
import { cliCommands } from '../../lib/command-palette-data';

const example: Example = {
  featureId: 'COMM-A04-F03',
  title: 'Prefix match strategy',
  description:
    'The prefix strategy matches only items whose title starts with the query. Leading whitespace in the query is trimmed; trailing whitespace is significant.',
  expectedBehavior:
    '"git" matches "git commit" and "git push" but not "digit format". "it" returns nothing under prefix and several items under substring. "Git " (with a trailing space) matches only titles that start with "git " and not "github login". Switching the strategy re-announces the result count.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: "matchStrategy: 'prefix'",
      type: "'substring' | 'prefix'",
      description:
        'An item matches only if its folded title starts with the folded query. Leading query whitespace is trimmed; trailing whitespace is significant.',
    },
    {
      kind: 'property',
      name: 'caseSensitive',
      type: 'boolean',
      description: 'Match case exactly. Default false.',
    },
  ],
  controls: [
    {
      name: 'matchStrategy',
      label: 'matchStrategy',
      type: 'select',
      default: 'prefix',
      options: [
        { value: 'substring', label: 'substring' },
        { value: 'prefix', label: 'prefix' },
      ],
    },
  ],
  sources: commandSources("{ matchStrategy: 'prefix' }"),
  render(target, values) {
    mountCommandDemo(target, {
      label: 'Search CLI commands',
      items: cliCommands,
      presets: ['git', 'it', 'Git '],
      options: {
        matchStrategy: values.matchStrategy === 'substring' ? 'substring' : 'prefix',
      },
    });
  },
};

export default example;