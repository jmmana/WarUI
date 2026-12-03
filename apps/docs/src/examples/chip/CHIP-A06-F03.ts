import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F03',
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" applies the enhanced-ratio palette, a double-width border, a double-width focus ring, an underline on selected chips and a dashed border on disabled ones, so no state relies on colour.',
    expectedBehavior:
      'Choosing high-contrast makes borders and the focus ring stronger; selected and disabled chips stay distinguishable.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const common: [string, string | true][] = [
        ['variant', 'filter'],
        ['theme', String(theme)],
      ];
      target.append(
        row(
          doc,
          chip(doc, '', [['label', 'Selected'], ['selected', true], ...common]),
          chip(doc, '', [['label', 'Idle'], ...common]),
          chip(doc, '', [['label', 'Disabled'], ['disabled', true], ...common]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Selected'],
      ['theme', 'high-contrast'],
    ]),
);
