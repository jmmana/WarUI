import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const PART_STYLES: Record<string, string> = {
  outline: 'outline: 2px dashed var(--war-color-danger); outline-offset: 2px;',
  accent:
    'background: var(--war-color-warning); border-color: var(--war-color-warning);',
  rounded: 'border-radius: 4px;',
};

export default sliderExample(
  {
    featureId: 'SLID-A08-F05',
    title: 'Exposed parts',
    description:
      'Exposes track, rail, fill, thumb, marks, label, value, and tooltip as stable ::part() hooks so pages restyle individual sub-elements without touching internals.',
    expectedBehavior:
      'Selecting a part and style rule updates only that exposed ::part() without hiding focus indicators.',
    controls: [
      choice('part', 'Part', 'thumb', [
        'track',
        'fill',
        'thumb',
        'label',
        'tooltip',
      ]),
      choice('stylePreset', 'Style', 'outline', [
        'outline',
        'accent',
        'rounded',
      ]),
    ],
    render(target, { part, stylePreset }) {
      const doc = target.ownerDocument;
      const css = doc.createElement('style');
      css.textContent = `war-slider.parts-demo::part(${String(part)}) { ${PART_STYLES[String(stylePreset)] ?? ''} }`;
      const el = slider(doc, '', [
        ['label', 'Master channel'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['show-value', true],
        ['tooltip', 'always'],
      ]) as WarSlider;
      el.classList.add('parts-demo');
      el.marks = [
        { value: 25, label: 'Low' },
        { value: 75, label: 'High' },
      ];
      const out = readout(
        doc,
        `Styled ::part(${String(part)}) with ${String(stylePreset)}`,
      );
      target.append(css, stack(doc, el, out));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Master channel'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['show-value', true],
    ])}\n/* war-slider::part(thumb) { border-radius: 4px; } */`,
);
