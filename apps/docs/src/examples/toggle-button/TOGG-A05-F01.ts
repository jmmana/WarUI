import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F01',
    title: 'role=button and aria-pressed sync',
    description:
      'The control is a native button; aria-pressed always mirrors the pressed state.',
    expectedBehavior:
      'Toggle it: the readout shows the same value the screen reader hears.',
    controls: [check('start', 'Start pressed', false)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(
        doc,
        'Bold',
        v.start ? [['default-pressed', true]] : [],
      );
      const show = (): void => {
        log.textContent = `aria-pressed=${t.shadowRoot?.querySelector('button')?.getAttribute('aria-pressed')}`;
      };
      t.addEventListener('war-change', () =>
        queueMicrotask(() => queueMicrotask(show)),
      );
      target.append(t, log);
      requestAnimationFrame(show);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['default-pressed', true]]),
);
