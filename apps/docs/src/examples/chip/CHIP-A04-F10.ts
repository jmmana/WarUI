import {
  check,
  chip,
  chipGroup,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = ['First', 'Second', 'Disabled', 'Fourth'];

export default groupExample(
  {
    featureId: 'CHIP-A04-F10',
    title: 'Keyboard roving',
    description:
      'Setting roving turns the chip group into a single Tab stop where Left/Right arrows, Home and End move focus among enabled chips, skipping disabled chips and respecting RTL.',
    expectedBehavior:
      'Tab once into the group, then use Arrow keys, Home and End to move focus across chips; toggle wrap to loop at the ends.',
    controls: [check('wrap', 'Wrap around ends', true)],
    render(target, { wrap }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Roving toolbar'],
        ['selection-mode', 'multiple'],
        ['roving', true],
        ...(wrap ? ([['roving-wrap', true]] as [string, true][]) : []),
      ]);
      for (const label of labels) {
        group.append(
          chip(doc, '', [
            ['label', label],
            ['variant', 'filter'],
            ...(label === 'Disabled' ? ([['disabled', true]] as [string, true][]) : []),
          ]),
        );
      }
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(
      frame,
      ['First', 'Second', 'Fourth'],
      [
        ['label', 'Roving toolbar'],
        ['selection-mode', 'multiple'],
        ['roving', true],
        ['roving-wrap', true],
      ],
      [['variant', 'filter']],
    ),
);
