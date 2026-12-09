import type { WarBackToTop } from '@warlockcode/warui';
import {
  actionButton,
  backToTop,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies batched updates via updateData() reusing existing DOM elements, toggles animation with animated, and suspends work with pause() / resume().',
    expectedBehavior:
      'Toggle animation or pause updates; changes coalesce and flush in one render on resume.',
    controls: [
      {
        name: 'rate',
        label: 'Batch size',
        type: 'number',
        default: 5,
        min: 1,
        max: 50,
      },
      check('animated', 'Animated', true),
    ],
    async render(target, { rate, animated }) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['show-label', ''],
        ['animated', animated ? 'true' : 'false'],
      ]) as WarBackToTop;
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      const refresh = () => {
        status.textContent = `paused: ${el.paused} · animated: ${el.animated} · badge: ${el.badge} · renders: ${el.perf.renders}`;
      };
      const stepBtn = actionButton(doc, 'Apply batch', () => {
        void el
          .updateData({ badge: el.badge + Number(rate), label: `Updates: ${el.badge + Number(rate)}` })
          .then(refresh);
      });
      const pauseBtn = actionButton(doc, 'Toggle pause', () => {
        if (el.paused) el.resume();
        else el.pause();
        refresh();
      });
      target.append(el, stepBtn, pauseBtn, status);
      await el.updateComplete;
      refresh();
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['animated', 'false'],
    ]),
);
