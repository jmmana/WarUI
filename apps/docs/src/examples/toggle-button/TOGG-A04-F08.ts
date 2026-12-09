import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F08',
    title: 'aria-pressed and visual state pairing',
    description:
      'The visual pressed style and aria-pressed always agree; data-pressed mirrors both.',
    expectedBehavior: 'The readout shows both values after every change.',
    controls: [check('start', 'Start pressed', false)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', []) as HTMLElement & {
        setPressed(v: boolean): boolean;
      };
      const show = (): void => {
        const inner = t.shadowRoot?.querySelector('button');
        log.textContent = `aria-pressed=${inner?.getAttribute('aria-pressed')} data-pressed=${inner?.getAttribute('data-pressed')}`;
      };
      t.addEventListener('war-change', () => queueMicrotask(show));
      target.append(t, log);
      if (v.start) t.setPressed(true);
      requestAnimationFrame(show);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
