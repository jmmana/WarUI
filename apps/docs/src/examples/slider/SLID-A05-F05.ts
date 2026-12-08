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
    featureId: 'SLID-A05-F05',
    title: 'Debounce and commit on release',
    description:
      'Debounces change events for expensive actions or defers commits until release, displaying a polite busy state while pending.',
    expectedBehavior:
      'Rapid adjustments coalesce into a single committed war-slider-change after the chosen delay, and pending updates can be canceled.',
    controls: [
      choice('debounce', 'Debounce (ms)', '300', ['0', '300', '600']),
      choice('commitOn', 'Commit on', 'change', [
        'change',
        'release',
        'immediate',
      ]),
    ],
    render(target, { debounce, commitOn }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Smart light brightness'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['debounce', String(debounce)],
        ['commit-on', String(commitOn)],
        ['show-value', true],
      ]) as WarSlider;

      let commits = 0;
      const out = readout(doc, 'Committed updates: 0');
      el.addEventListener('war-slider-change', () => {
        commits += 1;
        out.textContent = `Committed updates: ${commits} (value ${el.getValue()})`;
      });

      const cancelBtn = actionButton(doc, 'Cancel pending', () => {
        el.cancelDebounce();
      });

      target.append(stack(doc, el, row(doc, cancelBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Smart light brightness'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['debounce', '300'],
      ['commit-on', 'release'],
      ['show-value', true],
    ]),
);
