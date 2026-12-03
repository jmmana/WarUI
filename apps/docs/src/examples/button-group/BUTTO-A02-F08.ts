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
    featureId: 'BUTTO-A02-F08',
    title: 'Selected style and indicator',
    description:
      'Selection shows as a fill, a check mark or a sliding indicator.',
    expectedBehavior:
      'Switching the indicator changes how the selected button looks; the slider glides between buttons and does not animate with reduced motion.',
    controls: [
      choice('indicator', 'Indicator', 'slider', [
        'fill',
        'check',
        'slider',
        'none',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'single'],
        ['indicator', String(values.indicator)],
        ['default-value', 'day'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'single'],
      ['indicator', 'slider'],
      ['default-value', 'day'],
    ]),
);
