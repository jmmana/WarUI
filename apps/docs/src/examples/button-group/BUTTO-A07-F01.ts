import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  withReadout,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Start', [['value', 'start']]],
  ['Middle', [['value', 'middle']]],
  ['End', [['value', 'end']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'Setting dir="rtl", dir="auto" or inheriting direction mirrors button order, attached corner radii, directional icons and Left/Right arrow-key navigation.',
    expectedBehavior:
      'Switch between ltr, rtl and auto to see the attached borders and arrow-key navigation mirror cleanly.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, { dir }) {
      const doc = target.ownerDocument;
      const rtlLabels: readonly ButtonSpec[] = [
        ['البداية', [['value', 'start']]],
        ['الوسط', [['value', 'middle']]],
        ['النهاية', [['value', 'end']]],
      ];
      const group = richGroup(
        doc,
        dir === 'ltr' ? buttons : rtlLabels,
        [
          ['label', dir === 'ltr' ? 'Alignment' : 'المحاذاة'],
          ['dir', String(dir)],
          ['mode', 'single'],
          ['default-value', 'start'],
        ],
      );
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Alignment'],
      ['dir', 'rtl'],
      ['mode', 'single'],
      ['default-value', 'start'],
    ]),
);
