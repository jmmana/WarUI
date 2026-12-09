import { deriveIntentPalette } from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F10',
    title: 'Custom intent from a single color',
    description:
      'Define a custom intent from one base color; hover, active, tonal, border, gradient, and label shades derive deterministically.',
    expectedBehavior:
      'Changing customColor updates all derived shades live and lists the computed palette and contrast ratio.',
    controls: [
      {
        name: 'customColor',
        label: 'Custom color',
        type: 'text',
        default: '#7c3aed',
      },
      choice('variant', 'Variant', 'solid', variants),
      check('showPalette', 'Show derived palette', true),
    ],
    render(target, { customColor, variant, showPalette }) {
      const doc = target.ownerDocument;
      const color = String(customColor || '#7c3aed').trim();
      target.append(
        button(doc, 'Clinical action', [
          ['variant', String(variant)],
          ['intent', 'custom'],
          ['custom-color', color],
        ]),
      );
      if (showPalette) {
        const derived = deriveIntentPalette(color);
        const panel = doc.createElement('pre');
        panel.style.marginTop = 'var(--war-space-sm)';
        panel.style.fontSize = 'var(--war-font-size-xs)';
        panel.textContent = derived
          ? `base=${derived.base} onBase=${derived.onBase} (${derived.contrastRatio}:1)\nhover=${derived.hover} active=${derived.active}\nsoftBg=${derived.softBg} softFg=${derived.softFg}\nborder=${derived.border}`
          : 'Invalid color (fell back to neutral)';
        target.append(panel);
      }
    },
  },
  (frame) =>
    buttonSource(frame, 'Clinical action', [
      ['intent', 'custom'],
      ['custom-color', '#7c3aed'],
    ]),
);
