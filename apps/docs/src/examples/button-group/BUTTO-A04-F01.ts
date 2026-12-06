import {
  buttonGroup,
  buttonGroupExample,
  buttonGroupSource,
  check,
  logEvents,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F01',
    title: 'Text formatting toolbar',
    description:
      'Provides a formatting toolbar with bold, italic and underline toggles tied to an editor, including mixed selection state.',
    expectedBehavior:
      'Clicking or pressing Mod+B / Mod+I / Mod+U toggles formats; mixed state shows aria-pressed="mixed" and resolves on click.',
    controls: [check('mixed', 'Mixed italic state', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = buttonGroup(doc, '', [
        ['label', 'Formatting'],
        ['pattern', 'format'],
        ['value', 'bold'],
        ...when('mixed-values', values.mixed === true ? 'italic' : undefined),
      ]) as HTMLElement & { selectedValues?: readonly unknown[] };
      logEvents(doc, target, group, ['war-change', 'war-button-group-shortcut']);
    },
  },
  (frame) =>
    buttonGroupSource(frame, '', [
      ['label', 'Formatting'],
      ['pattern', 'format'],
      ['value', 'bold'],
      ['mixed-values', 'italic'],
    ]),
);
