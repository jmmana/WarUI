import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F07',
  'Label inside the group',
  'The label sits outside, inside or floats up when the field has a value.',
  {
    attributes: [
      ['label', 'Email'],
      ['label-placement', 'floating'],
    ],
    setup: ({ g, button }) => {
      for (const place of ['outside', 'inside', 'floating'] as const)
        button(place, () => (g.labelPlacement = place));
    },
    code: "for (const place of ['outside', 'inside', 'floating'] as const) button(place, () => (g.labelPlacement = place));",
  },
);
