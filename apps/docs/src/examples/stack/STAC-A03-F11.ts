import {
  apply,
  check,
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F11',
    title: 'Hide dividers on wrapped rows',
    description:
      'hide-divider-on-wrap hides the dividers while a wrapping row stack spans more than one line.',
    expectedBehavior:
      'Dividers show on single-line rows and hide when the row wraps, as configured.',
    controls: [
      check('hide-divider-on-wrap', 'Hide divider on wrap', true),
      num('width', 'Container width (px)', 480, 120, 480),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['wrap', true],
          ['divider', true],
          ['gap', 'md'],
        ],
        5,
        ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'],
      );
      apply(element, values, ['hide-divider-on-wrap']);
      target.append(
        box(
          doc,
          `padding:0.5rem;inline-size:${Number(values['width'] ?? 480)}px;max-inline-size:100%`,
          element,
        ),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['wrap', true],
      ['divider', true],
      ['hide-divider-on-wrap', true],
    ]),
);
