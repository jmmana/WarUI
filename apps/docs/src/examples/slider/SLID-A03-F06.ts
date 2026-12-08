import {
  check,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';
import type { WarSliderElement } from '@warlockcode/warui';

export default sliderExample(
  {
    featureId: 'SLID-A03-F06',
    title: 'Zones and thresholds',
    description:
      'Shades named threshold zones (safe, warning, danger) along the track and announces zone transitions as the thumb crosses boundaries.',
    expectedBehavior:
      'Dragging across 50 and 80 enters new zones and logs war-slider-zone-change events.',
    controls: [check('showZones', 'Show zones', true)],
    render(target, { showZones }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Load level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '35'],
        ['unit', '%'],
        ['show-value', true],
      ]) as WarSliderElement;
      if (showZones) {
        el.zones = [
          { from: 0, to: 50, label: 'Safe', tone: 'success' },
          { from: 50, to: 80, label: 'Warning', tone: 'warning' },
          { from: 80, to: 100, label: 'Danger', tone: 'danger' },
        ];
      }
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-zone-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Load level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '35'],
      ['unit', '%'],
      ['show-value', true],
    ]),
);
