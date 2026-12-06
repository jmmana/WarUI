import {
  buttonGroupExample,
  check,
  choice,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['First'],
  ['Disabled', [['disabled', true]]],
  ['Third'],
  ['Fourth'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F06',
    title: 'Keyboard roving navigation',
    description:
      'Uses one tab stop and moves focus with arrow keys, Home and End while skipping disabled buttons.',
    expectedBehavior:
      'Tab lands once on the active button; arrow keys, Home and End move focus and emit war-button-group-roving-change.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
      check('wrap', 'Wrap ends', true),
      check('rtl', 'RTL', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Roving toolbar'],
        ['roving', true],
        ['orientation', String(values.orientation ?? 'horizontal')],
        ['roving-wrap', values.wrap === false ? 'false' : 'true'],
        ...when('dir', values.rtl === true ? 'rtl' : undefined),
      ]);
      logEvents(doc, target, group, ['war-button-group-roving-change']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Roving toolbar'],
      ['roving', true],
      ['roving-wrap', 'true'],
    ]),
);
