import type { WarSlider, WarSliderStreamDetail } from '@warlockcode/warui';
import {
  actionButton,
  check,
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
    featureId: 'SLID-A06-F05',
    title: 'Live streaming values',
    description:
      'Throttles and batches rapid stream updates while locking out external updates during user drag so the thumb never fights the pointer.',
    expectedBehavior:
      'Burst stream pushes are batched at the configured throttle interval, and dragging holds user control until release.',
    controls: [
      choice('speed', 'Throttle window (ms)', '200', ['50', '200', '500']),
      check('lockWhileDragging', 'Lock while dragging', true),
    ],
    render(target, { speed, lockWhileDragging }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Stream level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '20'],
        ['throttle', String(speed)],
        ['show-value', true],
      ]) as WarSlider;
      el.lockWhileDragging = Boolean(lockWhileDragging);

      const out = readout(doc, 'Stream: idle');
      let seq = 20;

      el.addEventListener('war-slider-stream-update', (event) => {
        const detail = (event as CustomEvent<WarSliderStreamDetail>).detail;
        out.textContent = `Applied stream value=${detail.rawValue}, batched=${detail.batchedCount}, droppedWhileDragging=${detail.droppedWhileDragging}`;
      });

      const burstBtn = actionButton(doc, 'Push 5-value burst', () => {
        for (let i = 0; i < 5; i += 1) {
          seq = (seq + 7) % 101;
          el.pushStreamValue(seq);
        }
      });

      const timer = setInterval(() => {
        if (!el.isConnected) {
          clearInterval(timer);
          return;
        }
        seq = (seq + 3) % 101;
        const accepted = el.pushStreamValue(seq);
        if (!accepted) {
          out.textContent = `Locked during drag (dropped incoming ${seq})`;
        }
      }, 250);

      target.append(stack(doc, el, row(doc, burstBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Stream level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '20'],
      ['throttle', '200'],
      ['lock-while-dragging', true],
      ['show-value', true],
    ]),
);
