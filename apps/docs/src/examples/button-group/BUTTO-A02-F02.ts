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
    featureId: 'BUTTO-A02-F02',
    title: 'Multiple selection',
    description:
      'Several buttons can be selected; values are reported in button order.',
    expectedBehavior:
      'Each click toggles its button; the read-out lists the selected values in button order.',
    controls: [check('required', 'Keep at least one', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        ...when('required', values.required === true),
        ['default-values', 'day,month'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['default-values', 'day,month'],
    ]),
);
