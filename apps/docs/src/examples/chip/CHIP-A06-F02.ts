import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'The theme attribute scopes the WarUI light or dark tokens to the chip. auto removes the override so the chip follows the nearest theme region or the system setting.',
    expectedBehavior:
      'Switching the theme changes the chip colours immediately; auto follows the system.',
    controls: [
      choice('theme', 'Theme', 'dark', ['light', 'dark', 'auto']),
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', 'Themed'],
            ['variant', 'filter'],
            ['selected', true],
            ['theme', String(theme)],
          ]),
        ),
      );
    },
  },
  (frame) => chipSource(frame, '', [['label', 'Themed'], ['theme', 'dark']]),
);
