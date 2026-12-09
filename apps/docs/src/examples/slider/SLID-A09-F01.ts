import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F01',
    title: 'Right-to-left mirroring',
    description:
      'Mirrors layout, icons, progress fill, end labels, and arrow-key direction in right-to-left languages via dir or inherited ancestor direction.',
    expectedBehavior:
      'Switching direction mirrors the track, icons, and keyboard progression.',
    controls: [choice('direction', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, { direction }) {
      const doc = target.ownerDocument;
      const dir = String(direction);
      const el = slider(doc, '', [
        ['dir', dir],
        ['label', dir === 'rtl' ? 'مستوى الصوت (Volume)' : 'Volume'],
        ['min', '0'],
        ['max', '100'],
        ['value', '35'],
        ['show-value', true],
        ['end-labels', true],
        ['start-icon', 'volume-low'],
        ['end-icon', 'volume-high'],
      ]) as WarSlider;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `dir="${dir}" → resolvedDirection="${el.resolvedDirection}", value=${el.getRawValue()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['dir', 'rtl'],
      ['label', 'مستوى الصوت'],
      ['min', '0'],
      ['max', '100'],
      ['value', '35'],
      ['end-labels', true],
      ['start-icon', 'volume-low'],
      ['end-icon', 'volume-high'],
    ]),
);
