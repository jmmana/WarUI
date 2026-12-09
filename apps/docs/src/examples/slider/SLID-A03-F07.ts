import {
  check,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';
import type { WarSliderElement } from '@warlockcode/warui';

export default sliderExample(
  {
    featureId: 'SLID-A03-F07',
    title: 'Reference marker and default mark',
    description:
      'Places named reference or recommended markers along the track with optional magnetic snapping and screen-reader announcements.',
    expectedBehavior:
      'Markers appear on the track and dragging near the recommended level snaps when snapping is enabled.',
    controls: [check('snap', 'Snap to marker', true)],
    render(target, { snap }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Output level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['show-value', true],
      ]) as WarSliderElement;
      el.markers = [
        { value: 25, label: 'Default', kind: 'default', snap: Boolean(snap) },
        {
          value: 70,
          label: 'Recommended',
          kind: 'recommended',
          snap: Boolean(snap),
        },
      ];
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Output level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['show-value', true],
    ]),
);
