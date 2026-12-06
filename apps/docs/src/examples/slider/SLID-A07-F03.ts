import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A07-F03',
    title: 'Focus management',
    description:
      'Keeps focus predictable across thumb focus, popover open/close, and removed sub-controls without double-announcing focus changes.',
    expectedBehavior:
      'Running focus actions updates the focus tracker and ensures focus never strands on a removed button.',
    controls: [
      choice('action', 'Focus action', 'focus-thumb', [
        'focus-thumb',
        'confirm-warning',
        'toggle-popover',
      ]),
    ],
    render(target, { action }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Focus managed volume'],
        ['min', '0'],
        ['max', '100'],
        ['value', '85'],
        ['warn-confirmable', true],
        ['show-value', true],
      ]) as WarSlider;
      el.warn = { max: 80 };

      const out = readout(doc, 'Focused target: none');
      const syncTracker = () => {
        out.textContent = `Focused target: ${el.getFocusedTarget() ?? 'none'}`;
      };
      el.addEventListener('war-slider-focus', syncTracker);
      el.addEventListener('war-slider-blur', syncTracker);
      el.addEventListener('war-slider-warning-confirm', () => {
        void el.updateComplete.then(() => {
          queueMicrotask(syncTracker);
        });
      });

      const focusBtn = actionButton(doc, 'Focus thumb', () => {
        el.focus();
        syncTracker();
      });
      const confirmBtn = actionButton(doc, 'Focus & confirm warning', () => {
        const btn = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="warning-confirm"]',
        );
        if (btn) {
          btn.focus();
          syncTracker();
          btn.click();
          void el.updateComplete.then(() => queueMicrotask(syncTracker));
        }
      });

      void el.updateComplete.then(() => {
        if (action === 'focus-thumb') {
          el.focus();
          syncTracker();
        } else if (action === 'confirm-warning') {
          confirmBtn.click();
        } else if (action === 'toggle-popover') {
          el.floating = true;
          void el.updateComplete.then(() => {
            el.openPopover();
            void el.updateComplete.then(syncTracker);
          });
        }
      });

      target.append(stack(doc, el, row(doc, focusBtn, confirmBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Focus managed volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '85'],
      ['warn-confirmable', true],
      ['show-value', true],
    ]),
);
