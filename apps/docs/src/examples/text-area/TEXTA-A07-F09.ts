import {
  check,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F09',
    title: 'High contrast and forced colours',
    description:
      'Renders borders, focus rings, selection, and status markers using CSS system colours and non-colour icons and underline patterns.',
    expectedBehavior:
      'All borders, focus rings, selection highlights, and status icons remain distinct in forced-colours mode.',
    controls: [check('forcedColors', 'Forced-colours preview', true)],
    render(target, { forcedColors }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Check border and selection contrast', [
        ['label', 'High-contrast field'],
        ['forced-colors', Boolean(forcedColors)],
        ['error', 'Include at least one reference'],
        ['show-count', true],
        ['max-length', 120],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Check border and selection contrast', [
      ['label', 'High-contrast field'],
      ['forced-colors', true],
      ['error', 'Include at least one reference'],
      ['show-count', true],
      ['max-length', 120],
    ]),
);
