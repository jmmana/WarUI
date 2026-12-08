import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F11',
  'Nested groups',
  'A group inside a group merges its borders.',
  {
    attributes: [
      ['label', 'Booking'],
      ['prefix', '\u2708'],
    ],
    setup: ({ g, el }) => {
      g.inputs = [{ name: 'from', placeholder: 'From' }];
      const inner = el('war-input-group', '', { prefix: '→' });
      g.append(inner);
    },
    code: "g.inputs = [{ name: 'from', placeholder: 'From' }];\nconst inner = el('war-input-group', '', { prefix: '\u2192' });\ng.append(inner);",
  },
);
