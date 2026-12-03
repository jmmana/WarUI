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
    featureId: 'BUTTO-A01-F08',
    title: 'Dividers and separators',
    description:
      'Decorative dividers between buttons or sections.',
    expectedBehavior:
      'Turning separators on draws a divider between buttons; sections draws one only before marked buttons.',
    controls: [
      choice('separator', 'Separator', 'all', ['none', 'all', 'sections']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, ['Bold', 'Italic', 'Left', 'Right'], [
        ['label', 'Format'],
        ['separator', String(values.separator)],
      ]);
      group.children[2]?.setAttribute('data-group-section', '');
      target.append(group);
    },
  },
  (frame) => groupSource(frame, ['Bold', 'Italic', 'Left', 'Right'], [['label', 'Format'], ['separator', 'all']]),
);
