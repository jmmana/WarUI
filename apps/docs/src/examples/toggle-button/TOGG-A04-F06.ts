import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F06',
    title: 'Touch and pen taps',
    description:
      'Pointer, touch and pen taps toggle once, report pointerType and never select the label text.',
    expectedBehavior:
      'Tap with different devices; the log shows the pointer type.',
    controls: [check('log', 'Log pointer type', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', []);
      t.addEventListener('war-change', (e) => {
        log.textContent = `pointerType: ${(e as CustomEvent<{ pointerType?: string }>).detail.pointerType ?? 'keyboard'}`;
      });
      target.append(t, log);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
