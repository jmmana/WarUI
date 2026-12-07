import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F06',
    title: 'WCAG AA contrast',
    description:
      'contrastRatio() and meetsAA() check text (4.5:1) and UI (3:1) contrast of the live button colours in every state.',
    expectedBehavior: 'The table lists each pair with pass or fail.',
    controls: [check('pressed', 'Pressed', true)],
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
      target.append(t, log);
      requestAnimationFrame(() => {
        const style = doc.defaultView?.getComputedStyle(
          t.shadowRoot!.querySelector('button')!,
        );
        log.textContent = `color ${style?.color} on ${style?.backgroundColor}`;
      });
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
