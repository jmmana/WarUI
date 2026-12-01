import { coreSources, renderMatchDemo } from '../../lib/match-demo.js';
import type { Example } from '../../lib/examples.js';

const items = [
  'Open Recent File',
  'saveFileAs',
  'profile settings',
  'open_file',
  'open-file',
  'HTTPServer config',
  'v2Config',
  'src/utils/fileHelpers.ts',
];

const example: Example = {
  featureId: 'COMM-A04-F05',
  title: 'Word-boundary match strategy',
  description:
    "The query must start at the start of a word. Words start after a separator, at camelCase transitions (when splitCamelCase is on), before the last capital of a capital run ('HTTPServer' is 'HTTP' and 'Server') and at letter-to-digit transitions ('v2Config' is 'v', '2' and 'Config'). A custom wordSeparators value replaces the default set.",
  expectedBehavior:
    "'file' matches 'saveFileAs' only when splitCamelCase is on. 'ofile' never matches. 'as' matches 'saveFileAs' only with splitCamelCase on.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'strategy',
      type: "'wordBoundary'",
      description: 'Matches the query at the start of any word.',
    },
    {
      kind: 'option',
      name: 'wordSeparators',
      type: 'string',
      description: "Replaces the default separators ' -_./:'.",
    },
    {
      kind: 'option',
      name: 'splitCamelCase',
      type: 'boolean',
      description: 'Starts a new word at case and digit transitions. Default true.',
    },
  ],
  controls: [
    {
      name: 'splitCamelCase',
      label: 'splitCamelCase',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'wordSeparators',
      label: 'wordSeparators',
      type: 'text',
      default: ' -_./:',
    },
    {
      name: 'query',
      label: 'query',
      type: 'select',
      default: 'file',
      options: [
        { value: 'file', label: 'file' },
        { value: 'as', label: 'as' },
        { value: 'ofile', label: 'ofile' },
      ],
    },
  ],
  sources: coreSources(
    "['Open Recent File', 'saveFileAs', 'profile settings']",
    "{ strategy: 'wordBoundary', splitCamelCase: true, wordSeparators: ' -_./:' }",
  ),
  render(target, values) {
    renderMatchDemo(
      target,
      items,
      {
        strategy: 'wordBoundary',
        splitCamelCase: values.splitCamelCase === true,
        wordSeparators: String(values.wordSeparators),
      },
      String(values.query),
    );
  },
};

export default example;