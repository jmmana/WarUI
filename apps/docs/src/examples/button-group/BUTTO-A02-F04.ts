import {
  check,
  choice,
  valuedGroup,
  valuedSource,
  withReadout,
  when,
} from '../../lib/button-group-example.js';
import { buttonGroupExample } from '../../lib/button-group-example.js';

const items = [
  ['Day', 'day'],
  ['Week', 'week'],
  ['Month', 'month'],
] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A02-F04',
    title: 'Required and nullable selection',
    description:
      'A required group keeps its last selection; a nullable one can be emptied.',
    expectedBehavior:
      'With Required on, clicking the only selected button does nothing and explains why; off, it clears.',
    controls: [check('required', 'Required', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'single'],
        ...when('required', values.required === true),
        ['default-value', 'day'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'single'],
      ['required', 'true'],
      ['default-value', 'day'],
    ]),
);
