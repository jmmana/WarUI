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
    featureId: 'SLID-A08-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots (label, header, tooltip, thumb, empty) let teams replace text areas with custom markup while keeping accessible names and defaults when slots are empty.',
    expectedBehavior:
      'Enabling custom slots replaces default label, tooltip, or empty markup; turning them off restores defaults.',
    controls: [
      check('customLabel', 'Custom label slot', true),
      check('customTooltip', 'Custom tooltip slot', true),
      check('customEmpty', 'Custom empty slot (neutral start)', true),
    ],
    render(target, { customLabel, customTooltip, customEmpty }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Default output'],
        ['min', '0'],
        ['max', '100'],
        ['tooltip', 'always'],
        ['show-value', true],
      ]) as WarSlider;

      if (customEmpty) {
        el.neutralStart = true;
      } else {
        el.value = 50;
      }

      if (customLabel) {
        const lbl = doc.createElement('strong');
        lbl.slot = 'label';
        lbl.textContent = 'Slotted studio gain';
        el.append(lbl);
      }
      if (customTooltip) {
        const tip = doc.createElement('span');
        tip.slot = 'tooltip';
        tip.textContent = 'Custom tooltip content';
        el.append(tip);
      }
      if (customEmpty) {
        const empty = doc.createElement('em');
        empty.slot = 'empty';
        empty.textContent = 'No level chosen yet — drag or press an arrow key.';
        el.append(empty);
      }

      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `Accessible name: "${el.getAccessibleName()}"`;
      });
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(
      frame,
      '<strong slot="label">Slotted studio gain</strong><span slot="tooltip">Custom tooltip</span>',
      [
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['tooltip', 'always'],
      ],
    ),
);
