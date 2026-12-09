import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F08',
    title: 'Reduced motion',
    description:
      'Transitions stop under prefers-reduced-motion; respect-reduced-motion="false" keeps them.',
    expectedBehavior:
      'Switch the system reduced-motion setting and watch the colour change.',
    controls: [check('respect', 'Respect reduced motion', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(doc, 'Bold', [
          ['transition-duration', '600'],
          ['respect-reduced-motion', v.respect ? 'true' : 'false'],
        ]),
      );
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [['respect-reduced-motion', 'true']]),
);
