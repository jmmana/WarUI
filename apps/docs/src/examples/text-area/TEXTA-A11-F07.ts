import type { WarTextArea } from '@warlockcode/warui';
import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F07',
    title: 'Error boundaries and recovery',
    description:
      'Isolates exceptions in custom validators, highlighters, preview renderers, and formatters, emits `war-text-area-error`, preserves the last good view, and offers `retry()`.',
    expectedBehavior:
      'Injecting a fault shows the recoverable error boundary banner without crashing the editor; clicking Retry recovers once cleared.',
    controls: [
      choice('faultType', 'Fault type', 'validator', [
        'validator',
        'preview',
        'formatter',
      ]),
    ],
    render(target, { faultType }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Boundary-protected editor'],
        ['value', 'Last known good content'],
      ]) as WarTextArea;

      const log = readout(doc, 'No faults active.');
      let fail = true;

      el.addEventListener('war-text-area-error', (e) => {
        const detail = (e as CustomEvent).detail as { source: string; message: string };
        log.textContent = `Caught in ${detail.source}: ${detail.message}`;
      });
      el.addEventListener('war-text-area-retry', (e) => {
        const detail = (e as CustomEvent).detail as { recovered: boolean; retryCount: number };
        log.textContent = `Retry #${detail.retryCount}: recovered=${String(detail.recovered)}`;
      });

      const bar = actions(doc, [
        {
          label: `Inject ${String(faultType)} fault`,
          onClick: () => {
            fail = true;
            if (faultType === 'preview') {
              el.pattern = 'comment';
              el.preview = () => {
                if (fail) throw new Error('Custom preview crashed');
                return 'Recovered preview';
              };
              el.setPreviewMode('preview');
            } else if (faultType === 'formatter') {
              el.reportError('formatter', new Error('Locale formatter failed'));
            } else {
              el.validators = [
                () => {
                  if (fail) throw new Error('Validator exception');
                  return true;
                },
              ];
              el.value = `${el.value}!`;
            }
          },
        },
        {
          label: 'Clear fault & retry',
          onClick: () => {
            fail = false;
            void el.retry();
          },
        },
      ]);

      target.append(stack(doc, el, bar, log));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Boundary-protected editor'],
      ['value', 'Last known good content'],
    ]),
);
