import {
  buttonGroup,
  buttonGroupExample,
  check,
  choice,
  groupButton,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A01-F06',
    title: 'Responsive wrapping and stacking',
    description:
      'Under a breakpoint the group wraps or stacks instead of overflowing.',
    expectedBehavior:
      'Narrowing the container below the breakpoint wraps or stacks the buttons.',
    controls: [
      choice('responsive', 'Rule', 'stack', ['none', 'wrap', 'stack']),
      { name: 'width', label: 'Container width (px)', type: 'number', default: 260, min: 120, max: 600 },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('div');
      frame.style.inlineSize = `${Number(values.width)}px`;
      frame.style.maxInlineSize = '100%';
      frame.append(
        groupOf(doc, ['Day', 'Week', 'Month', 'Year'], [
          ['label', 'Calendar view'],
          ['responsive', String(values.responsive)],
          ['breakpoint', '320'],
        ]),
      );
      target.append(frame);
    },
  },
  (frame) => groupSource(frame, ['Day', 'Week', 'Month', 'Year'], [['label', 'Calendar view'], ['responsive', 'stack'], ['breakpoint', '320']]),
);
