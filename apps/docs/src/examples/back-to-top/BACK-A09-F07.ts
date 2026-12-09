import type { WarBackToTop } from '@warlockcode/warui';
import {
  actionButton,
  backToTop,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'Contains faults from custom formatters, loaders and handlers, emits war-back-to-top-error, announces the failure and recovers cleanly via retry().',
    expectedBehavior:
      'Inject a fault; the component enters the error state, emits an error event and recovers when Retry is clicked.',
    controls: [
      choice('fault', 'Fault source', 'tooltip', ['tooltip', 'formatter', 'feature']),
    ],
    render(target, { fault }) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
      ]) as WarBackToTop;
      const log = doc.createElement('p');
      log.setAttribute('role', 'status');
      log.textContent = 'Healthy (ready)';
      el.addEventListener('war-back-to-top-error', (e) => {
        const detail = (e as CustomEvent<{ source: string; message: string }>).detail;
        log.textContent = `Contained ${detail.source} error: ${detail.message}`;
      });
      const injectBtn = actionButton(doc, 'Inject fault', () => {
        el.reportError(String(fault), new Error(`Simulated ${String(fault)} failure`));
      });
      const retryBtn = actionButton(doc, 'Retry', () => {
        el.retry();
        log.textContent = `Health after retry: ${el.health}`;
      });
      target.append(el, injectBtn, retryBtn, log);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
    ]),
);
