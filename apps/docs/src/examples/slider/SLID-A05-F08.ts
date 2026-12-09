import type { WarSlider } from '@warlockcode/warui';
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
    featureId: 'SLID-A05-F08',
    title: 'Linked sliders and constraints',
    description:
      'Connects multiple sliders under a shared link group so their sum stays fixed at a declared total.',
    expectedBehavior:
      'Adjusting any slider proportionally rebalances the other unlocked sliders so all three shares always add up to 100.',
    controls: [check('lockThird', 'Lock third share', false)],
    render(target, { lockThird }) {
      const doc = target.ownerDocument;
      const group = `budget-demo-${Math.random().toString(36).slice(2, 7)}`;
      const a = slider(doc, '', [
        ['label', 'Product'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['link', group],
        ['total', '100'],
        ['show-value', true],
      ]) as WarSlider;
      const b = slider(doc, '', [
        ['label', 'Design'],
        ['min', '0'],
        ['max', '100'],
        ['value', '30'],
        ['link', group],
        ['total', '100'],
        ['show-value', true],
      ]) as WarSlider;
      const c = slider(doc, '', [
        ['label', 'Research'],
        ['min', '0'],
        ['max', '100'],
        ['value', '20'],
        ['link', group],
        ['total', '100'],
        ['link-locked', Boolean(lockThird)],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, 'Total: 100');
      const syncTotal = () => {
        const sum =
          Number(a.getValue()) + Number(b.getValue()) + Number(c.getValue());
        out.textContent = `Total: ${sum}`;
      };
      for (const el of [a, b, c]) {
        el.addEventListener('war-slider-input', syncTotal);
        el.addEventListener('war-slider-change', syncTotal);
      }

      target.append(stack(doc, a, b, c, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Product'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['link', 'budget'],
      ['total', '100'],
      ['show-value', true],
    ]),
);
