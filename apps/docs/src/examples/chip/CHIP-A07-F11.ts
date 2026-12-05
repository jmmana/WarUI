import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'Enabling pseudo-locale accents and lengthens chip labels and built-in strings inside brackets so teams can spot truncation and hardcoded copy early.',
    expectedBehavior:
      'Toggle pseudo-locale on to inspect expanded bracketed text and verify layout resilience.',
    controls: [check('pseudo', 'Pseudo-locale', true)],
    render(target, { pseudo }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Design system'],
        ['variant', 'input'],
        ...(pseudo ? ([['pseudo-locale', true]] as [string, true][]) : []),
      ]);
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Design system'],
      ['variant', 'input'],
      ['pseudo-locale', true],
    ]),
);
