import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F07',
    title: 'Forced-colors adaptation',
    description:
      'Under forced-colors the button uses ButtonFace, ButtonText, Highlight and GrayText with border styles that show pressed and disabled without colour.',
    expectedBehavior:
      'Turn on forced colours in the browser tools to see the system palette.',
    controls: [check('disabled', 'Show disabled', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(doc, 'On', [['default-pressed', true]]),
        toggleButton(doc, 'Off', []),
        ...(v.disabled
          ? [toggleButton(doc, 'Disabled', [['disabled', true]])]
          : []),
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['default-pressed', true]]),
);
