import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F04',
    title: 'Space and Enter activation',
    description:
      'Space and Enter toggle once per press; key auto-repeat is ignored and the page does not scroll.',
    expectedBehavior:
      'Hold Enter or Space on the focused button: it toggles once.',
    controls: [check('track', 'Count changes', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', []);
      let n = 0;
      t.addEventListener('war-change', () => {
        log.textContent = `Changes: ${++n}`;
      });
      target.append(t, log);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
