import {
  buttonGroup,
  buttonGroupExample,
  buttonGroupSource,
  check,
  choice,
  when,
  withReadout,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F02',
    title: 'Alignment and view switchers',
    description:
      'Offers a ready segmented switcher for views or alignment, exposing the active value.',
    expectedBehavior:
      'Selecting List or Grid updates the segmented value and moves the indicator; RTL mirrors layout and navigation.',
    controls: [
      choice('indicator', 'Indicator', 'slider', ['fill', 'slider', 'check']),
      check('rtl', 'RTL', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = buttonGroup(doc, '', [
        ['label', 'View'],
        ['pattern', 'segmented'],
        ['value', 'list'],
        ['indicator', String(values.indicator ?? 'slider')],
        ...when('dir', values.rtl === true ? 'rtl' : undefined),
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    buttonGroupSource(frame, '', [
      ['label', 'View'],
      ['pattern', 'segmented'],
      ['value', 'list'],
      ['indicator', 'slider'],
    ]),
);
