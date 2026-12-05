import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'Supports injected fake clocks and fixed-locale formatting so timer-driven feedback and counts are identical in every environment.',
    expectedBehavior:
      'Click Copy, then advance the fake clock by 1000ms steps: the success state resets at the exact configured success-duration.',
    controls: [
      choice('fixedLocale', 'Fixed locale', 'en-US', ['en-US', 'es-ES', 'de-DE']),
      { name: 'stepMs', label: 'Clock step (ms)', type: 'number', default: 1000, min: 100, max: 5000 },
    ],
    async render(target, state) {
      const { createCopyFakeClock } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const clock = createCopyFakeClock(1_700_000_000_000);
      const el = copyButton(target, 'Copy with fake clock', [
        ['value', 'deterministic-output'],
        ['fixed-locale', String(state.fixedLocale)],
        ['success-duration', '2000'],
        ['show-count', true],
      ]);
      el.clock = clock;

      const readout = doc.createElement('output');
      readout.setAttribute('role', 'status');
      const updateReadout = () => {
        readout.textContent = `Fake clock: ${clock.now()}ms | pending timers: ${clock.pendingCount()} | state: ${String(el.state)}`;
      };
      updateReadout();

      const stepBtn = doc.createElement('button');
      stepBtn.type = 'button';
      stepBtn.textContent = `Advance +${state.stepMs}ms`;
      stepBtn.addEventListener('click', () => {
        clock.advance(Number(state.stepMs) || 1000);
        updateReadout();
      });
      el.addEventListener('war-copy-state-change', updateReadout);

      target.append(doc.createElement('br'), stepBtn, ' ', readout);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy with fake clock', [
      ['value', 'deterministic-output'],
      ['fixed-locale', 'en-US'],
      ['success-duration', '2000'],
    ]),
);
