import {
  buttonGroupExample,
  check,
  choice,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Zoom out', [['value', 'out']]],
  ['Reset', [['value', 'reset']]],
  ['Zoom in', [['value', 'in']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F11',
    title: 'Touch and magnification',
    description:
      'Maintains >= 44px touch targets with spacing and wraps cleanly without clipping under high zoom.',
    expectedBehavior:
      'Enabling touch-targets and simulating 400% zoom or narrow containers keeps buttons usable and unclipped.',
    controls: [
      check('touchTargets', 'Touch targets', true),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      check('narrowZoom', 'Simulate narrow / 4x zoom', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      if (values.narrowZoom === true) {
        box.style.maxInlineSize = '14rem';
        box.style.fontSize = '1.25rem';
      }
      const group = richGroup(doc, buttons, [
        ['label', 'Magnification'],
        ['size', String(values.size ?? 'md')],
        ['responsive', 'wrap'],
        ['attached', 'false'],
        ...when('touch-targets', values.touchTargets !== false),
      ]);
      box.append(group);
      target.append(box);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Magnification'],
      ['size', 'md'],
      ['responsive', 'wrap'],
      ['attached', 'false'],
      ['touch-targets', true],
    ]),
);
