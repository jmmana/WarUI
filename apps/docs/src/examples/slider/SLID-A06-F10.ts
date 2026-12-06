import type { WarSlider, WarSliderSpeedDetail } from '@warlockcode/warui';
import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F10',
    title: 'Control of animations and playback speed',
    description:
      'Adjusts animation or playback speed with named presets, pause/reset buttons, live speed preview, and prefers-reduced-motion support.',
    expectedBehavior:
      'Dragging or clicking speed presets updates the speed multiplier; Pause toggles 0x and Reset returns to 1x.',
    controls: [
      check('allowPause', 'Allow pause', true),
      check('respectReducedMotion', 'Respect reduced motion', true),
    ],
    render(target, { allowPause, respectReducedMotion }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Playback speed'],
        ['show-value', true],
      ]) as WarSlider;
      el.speed = {
        defaultSpeed: 1,
        allowPause: Boolean(allowPause),
        respectReducedMotion: Boolean(respectReducedMotion),
      };

      const out = readout(doc, 'Speed: 1x');
      el.addEventListener('war-slider-speed-change', (event) => {
        const detail = (event as CustomEvent<WarSliderSpeedDetail>).detail;
        out.textContent = `Speed: ${detail.paused ? 'Paused' : `${detail.speed}x`} (reducedMotion=${detail.reducedMotion})`;
      });
      el.addEventListener('war-slider-input', () => {
        const val = el.getRawValue();
        out.textContent = `Speed: ${val <= 0 ? 'Paused' : `${val}x`}`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Playback speed'],
      ['speed', true],
      ['show-value', true],
    ]),
);
