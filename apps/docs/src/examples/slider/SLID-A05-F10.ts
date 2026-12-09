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
    featureId: 'SLID-A05-F10',
    title: 'Saved values and persistence',
    description:
      'Optionally stores the slider value under a host key with schema versioning, expiry, and reset cleanup.',
    expectedBehavior:
      'Changing the slider saves its value locally; remounting or restoring retrieves it, and reset clears storage.',
    controls: [
      choice('storage', 'Storage', 'local', ['local', 'session', 'none']),
    ],
    render(target, { storage }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Remembered volume'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '40'],
        ['persist-key', 'warui-docs-slider-volume'],
        ['persist-storage', String(storage)],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, `Current value: ${el.getValue()}`);
      el.addEventListener('war-slider-change', () => {
        out.textContent = `Saved value: ${el.getValue()}`;
      });
      el.addEventListener('war-slider-restore', () => {
        out.textContent = `Restored saved value: ${el.getValue()}`;
      });

      const restoreBtn = actionButton(doc, 'Restore', () => {
        const ok = el.restorePersistedValue();
        out.textContent = ok
          ? `Restored saved value: ${el.getValue()}`
          : 'No saved value found.';
      });
      const resetBtn = actionButton(doc, 'Reset & clear', () => {
        el.reset();
        out.textContent = `Cleared storage; reset to ${el.getValue()}`;
      });

      target.append(stack(doc, el, row(doc, restoreBtn, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Remembered volume'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '40'],
      ['persist-key', 'volume-level'],
      ['persist-storage', 'local'],
      ['show-value', true],
    ]),
);
