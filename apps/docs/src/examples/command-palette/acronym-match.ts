import { coreSources, renderMatchDemo } from '../../lib/match-demo.js';
import type { Example } from '../../lib/examples.js';

const items = [
  'Go To Definition',
  'Go To Line',
  'Find In Project',
  'Find In Files',
  'Toggle Terminal',
  'getTimeDelta',
  'Save',
];

const example: Example = {
  featureId: 'COMM-A04-F06',
  title: 'Acronym match strategy',
  description:
    "The query is matched against the first letters of the words of the title, using the same word rules as the word-boundary strategy. Small words such as 'to' and 'of' are not skipped. Matched initials are highlighted with bold and underline, so highlighting is not conveyed by colour alone.",
  expectedBehavior:
    "'gtd' matches 'Go To Definition'. With acronymAllowPartial on, 'td' also matches it. With the option off, the query must match from the first initial.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'strategy',
      type: "'acronym'",
      description: 'Matches the query against the initials of the title words.',
    },
    {
      kind: 'option',
      name: 'acronymAllowPartial',
      type: 'boolean',
      description:
        'Accepts any contiguous run of initials instead of a prefix. Default false.',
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
      name: 'acronymAllowPartial',
      label: 'acronymAllowPartial',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'splitCamelCase',
      label: 'splitCamelCase',
      type: 'checkbox',
      default: true,
    },
    { name: 'query', label: 'query', type: 'text', default: 'gtd' },
  ],
  sources: coreSources(
    "['Go To Definition', 'Find In Project', 'getTimeDelta']",
    "{ strategy: 'acronym', acronymAllowPartial: false, splitCamelCase: true }",
  ),
  render(target, values) {
    renderMatchDemo(
      target,
      items,
      {
        strategy: 'acronym',
        acronymAllowPartial: values.acronymAllowPartial === true,
        splitCamelCase: values.splitCamelCase === true,
      },
      String(values.query),
    );
  },
};

export default example;