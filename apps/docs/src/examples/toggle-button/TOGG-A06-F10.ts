import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F10',
    title: 'Print and high-DPI clarity',
    description:
      'Under @media print the toggle drops colour reliance: pressed uses a double border and bold underlined text.',
    expectedBehavior:
      'Preview shows pressed and unpressed distinct without colour.',
    controls: [check('print', 'Print preview')],
    render(target, v) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      if (v.print) {
        box.style.background = 'Canvas';
        box.style.color = 'CanvasText';
        box.style.padding = '0.5rem';
        box.style.outline = '1px dashed CanvasText';
      }
      box.append(
        toggleButton(doc, 'Unpressed', []),
        toggleButton(doc, 'Pressed', [['default-pressed', true]]),
      );
      target.append(box);
    },
  },
  (frame) => toggleButtonSource(frame, 'Print me', []),
);
