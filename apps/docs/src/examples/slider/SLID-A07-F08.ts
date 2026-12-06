import type { WarSlider } from '@warlockcode/warui';
import {
  check,
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A07-F08',
    title: 'Tooltips and hover content',
    description:
      'Exposes value tooltips with role="tooltip", shows them on focus when showOnFocus is enabled, keeps them persistent on hover, and dismisses them on Escape.',
    expectedBehavior:
      'Focusing or hovering the slider reveals the accessible tooltip; pressing Escape dismisses it cleanly.',
    controls: [
      choice('tooltipMode', 'Tooltip mode', 'auto', ['auto', 'always', 'never']),
      check('showOnFocus', 'Show on focus', true),
    ],
    render(target, { tooltipMode, showOnFocus }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Detail tooltip'],
        ['min', '0'],
        ['max', '100'],
        ['value', '64'],
        ['tooltip', String(tooltipMode)],
        ['tooltip-format', 'Current: {value}%'],
        ['show-value', true],
      ]) as WarSlider;
      el.showOnFocus = Boolean(showOnFocus);

      const out = readout(
        doc,
        `tooltip=${String(tooltipMode)}, showOnFocus=${Boolean(showOnFocus)} (press Escape to dismiss)`,
      );

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Detail tooltip'],
      ['min', '0'],
      ['max', '100'],
      ['value', '64'],
      ['tooltip', 'auto'],
      ['show-on-focus', true],
      ['show-value', true],
    ]),
);
