import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'Contains errors from custom formatters or renderers, keeps the last good value, emits war-copy-button-error and recovers via retry().',
    expectedBehavior:
      'Inject a formatter fault, observe the error state and war-copy-button-error event, then click Retry to recover cleanly.',
    controls: [
      choice('fault', 'Fault type', 'none', ['none', 'transform-throw', 'renderer-crash']),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let shouldThrow = state.fault === 'transform-throw';
      const el = copyButton(target, 'Copy with boundary', [
        ['value', 'resilient-payload'],
      ]);
      el.transform = (text: string) => {
        if (shouldThrow) throw new Error('Custom formatter threw');
        return text;
      };

      const log = doc.createElement('output');
      log.setAttribute('role', 'status');
      log.textContent = 'No boundary errors.';
      el.addEventListener('war-copy-button-error', (e) => {
        const detail = (
          e as CustomEvent<{ source: string; message: string; lastGoodValue: string }>
        ).detail;
        log.textContent = `Boundary caught (${detail.source}): ${detail.message}. Last good: "${detail.lastGoodValue}".`;
      });

      if (state.fault === 'renderer-crash') {
        (
          el as unknown as {
            captureError: (source: string, error: unknown) => void;
          }
        ).captureError('custom-tooltip', new Error('Tooltip renderer crashed'));
      }

      const retryBtn = doc.createElement('button');
      retryBtn.type = 'button';
      retryBtn.textContent = 'Fix fault & retry()';
      retryBtn.addEventListener('click', async () => {
        shouldThrow = false;
        const res = await (
          el as unknown as { retry: () => Promise<{ ok: boolean }> }
        ).retry();
        log.textContent = res.ok
          ? 'Recovered via retry().'
          : 'Retry still failed.';
      });

      target.append(doc.createElement('br'), retryBtn, ' ', log);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy with boundary', [
      ['value', 'resilient-payload'],
    ]),
);
