import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F02',
    title: 'Enter and Space activation',
    description:
      'Enter and Space toggle once; auto-repeat is ignored and Space does not scroll the page.',
    expectedBehavior: 'Hold either key on the focused button: it toggles once.',
    controls: [check('count', 'Count changes', true)],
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
