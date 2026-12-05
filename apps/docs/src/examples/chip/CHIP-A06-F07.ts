import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';
import { createChipTheme } from '@warlockcode/warui';

const BRANDS: Record<string, string> = {
  'Indigo brand': 'rgb(30, 64, 175)',
  'Forest brand': 'rgb(22, 101, 52)',
  'Sunlight brand (light)': 'rgb(253, 224, 71)',
  'Custom CSS token': 'var(--war-color-primary)',
};

export default chipExample(
  {
    featureId: 'CHIP-A06-F07',
    title: 'Brand theming kit',
    description:
      'createChipTheme() generates a complete token block from minimal brand settings (colour, radius, font), runs WCAG contrast checks, and outputs pasteable CSS tokens.',
    expectedBehavior:
      'Select a brand preset and corner radius to generate a token theme and inspect contrast check results.',
    controls: [
      choice('brand', 'Brand colour', 'Indigo brand', Object.keys(BRANDS)),
      choice('radius', 'Corner radius', '0.75rem', ['0.25rem', '0.75rem', '999px']),
    ],
    render(target, { brand, radius }) {
      const doc = target.ownerDocument;
      const result = createChipTheme({
        color: BRANDS[String(brand)] ?? 'rgb(30, 64, 175)',
        radius: String(radius),
      });
      const el = chip(doc, '', [['label', String(brand)], ['clickable', true]]);
      for (const [k, v] of Object.entries(result.tokens)) {
        el.style.setProperty(k, v);
      }
      const check = result.contrast[0];
      const summary = check?.ratio
        ? `Contrast: ${check.ratio}:1 (${check.passes ? 'AA pass' : 'AA fail'}, ${check.foregroundTone} text)`
        : 'Contrast: dynamic token — verify against target theme';
      target.append(row(doc, el), readout(doc, summary));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Brand chip'],
      ['clickable', true],
    ]),
);
