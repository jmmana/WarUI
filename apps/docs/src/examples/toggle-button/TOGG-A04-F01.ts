import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F01',
    title: 'Pointer hover and press feedback',
    description:
      'Enabled buttons show a hover and a pressed overlay; disabled and read-only buttons stay still.',
    expectedBehavior:
      'Hover and press the buttons; the disabled one does not react.',
    controls: [check('disabled', 'Disable the second', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const a = toggleButton(doc, 'Bold', []);
      const b = toggleButton(
        doc,
        'Italic',
        v.disabled ? [['disabled', true]] : [],
      );
      target.append(a, b);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
