import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F02',
    title: 'Vertical divider',
    description:
      'Draws a vertical line that fills the height of its flex or grid parent. Works inside toolbars.',
    expectedBehavior:
      'In a flex row the line stretches to the row height between Start and End. Switching to horizontal draws it across the row instead. The spacing is applied on the inline sides and mirrors in right-to-left layouts.',
    controls: [
      choice('orientation', 'Orientation', 'vertical', [
        'vertical',
        'horizontal',
      ]),
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'orientation="vertical"',
        type: "'horizontal' | 'vertical'",
        description:
          'Vertical line that stretches in a flex or grid parent (align-self: stretch). It has a minimum height of 1em when the parent has auto height.',
      },
      {
        kind: 'Accessibility',
        name: 'aria-orientation',
        description: 'Set to "vertical" on the separator.',
      },
    ],
    render(target, { orientation }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [['orientation', String(orientation)]]),
          true,
        ),
      );
    },
  },
  (frame) => dividerSource(frame, [['orientation', 'vertical']]),
);
