import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F07',
  'Value transformation pipeline',
  'A transform pipeline shapes the stored value.',
  {
    attributes: [['label', 'Slug']],
    setup: ({ g, log }) => {
      g.transforms = [
        (v) => v.toLowerCase(),
        (v) => v.replace(/\s+/g, '-'),
        (v) => v.replace(/[^a-z0-9-]/g, ''),
      ];
      g.addEventListener('war-input', () => log(g.value));
    },
    code: "g.transforms = [(v) => v.toLowerCase(), (v) => v.replace(/\\s+/g, '-'), (v) => v.replace(/[^a-z0-9-]/g, '')];\ng.addEventListener('war-input', () => log(g.value));",
  },
);
