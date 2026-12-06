import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
} from '../../lib/button-group-example.js';

const items = [
  ['Series A', 'a'],
  ['Series B', 'b'],
  ['Series C', 'c'],
  ['Series D', 'd'],
] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Sequential, diverging and categorical palettes with colour-blind-safe options and non-colour marker cues.',
    expectedBehavior:
      'Picking a palette updates each button colour token and adds a non-colour marker cue.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'okabe-ito',
        'blues',
        'orange-blue',
        'brand',
        'sequential',
        'diverging',
        'categorical',
        'accessible',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Data series'],
        ['mode', 'single'],
        ['value', 'a'],
        ['palette', String(values.palette ?? 'okabe-ito')],
      ]);
      target.append(group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Data series'],
      ['mode', 'single'],
      ['value', 'a'],
      ['palette', 'okabe-ito'],
    ]),
);
