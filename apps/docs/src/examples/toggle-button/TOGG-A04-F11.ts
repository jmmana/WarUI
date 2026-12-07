import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F11',
    title: 'Escape does not unpress',
    description:
      'Escape never toggles or clears a toggle button, so surrounding popovers can use it.',
    expectedBehavior:
      'Press Escape on the focused pressed button: it stays pressed and the event still bubbles.',
    controls: [check('pressed', 'Start pressed', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(
        doc,
        'Bold',
        v.pressed ? [['default-pressed', true]] : [],
      );
      doc.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') log.textContent = 'Escape reached the page';
        },
        { once: true },
      );
      target.append(t, log);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['default-pressed', true]]),
);
