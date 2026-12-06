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
    featureId: 'SLID-A07-F06',
    title: 'Item-level semantics',
    description:
      'Exposes name, value, aria-posinset, aria-setsize, and selection state for discrete stops, presets, and rating items.',
    expectedBehavior:
      'Selecting an item updates aria-posinset and the item inspector immediately.',
    controls: [
      choice('item', 'Selected stop', 'med', ['low', 'med', 'high', 'ultra']),
    ],
    render(target, { item }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Render quality'],
        ['show-value', true],
      ]) as WarSlider;
      el.stops = [
        { key: 'low', label: 'Low' },
        { key: 'med', label: 'Medium' },
        { key: 'high', label: 'High' },
        { key: 'ultra', label: 'Ultra' },
      ];
      el.value = String(item);

      const out = readout(doc);
      const refresh = () => {
        const items = el.getItemSemantics();
        const active = items.find((i) => i.selected) ?? items[0];
        out.textContent = active
          ? `Item: ${active.name} (${active.value}) | pos ${active.posinset} of ${active.setsize} | role=${active.role}`
          : 'No items';
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Render quality'],
      ['show-value', true],
    ]),
);
