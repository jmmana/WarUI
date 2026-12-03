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
    featureId: 'BUTTO-A01-F09',
    title: 'Icon-only and icon-text groups',
    description:
      'Every button can show only its icon; the label becomes the tooltip.',
    expectedBehavior:
      'Icon-only hides the text, keeps the accessible name and shows the label as a tooltip.',
    controls: [
      check('iconOnly', 'Icon only', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = buttonGroup(doc, '', [
        ['label', 'Format'],
        ...when('icon-only', values.iconOnly),
      ]);
      for (const [icon, name] of [['B', 'Bold'], ['I', 'Italic'], ['U', 'Underline']] as const) {
        group.append(groupButton(doc, icon, [['label', name]]));
      }
      target.append(group);
    },
  },
  (frame) => groupSource(frame, ['B', 'I', 'U'], [['label', 'Format'], ['icon-only', true]]),
);
