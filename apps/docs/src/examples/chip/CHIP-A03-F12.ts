import {
  chip,
  chipExample,
  chipSource,
  logEvents,
  row,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A03-F12',
    title: 'Hover card and tooltip',
    description:
      'Hovering or focusing the chip opens a tooltip or rich slotted hover card after tooltip-delay milliseconds. Escape dismisses it, touch taps toggle it, and it flips above the chip when near the bottom viewport edge.',
    expectedBehavior:
      'Hover or focus the chip to reveal the slotted hover card after the chosen delay; press Escape or leave to close it.',
    controls: [
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 200,
        min: 0,
        max: 1500,
      },
    ],
    render(target, { delay }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Design system'],
        ['tooltip-delay', String(delay)],
      ]);
      const card = slotted(
        doc,
        'tooltip',
        'Owner: Core UI · 14 open tasks · Updated today',
      );
      el.append(card);
      target.append(row(doc, el));
      logEvents(target, el, ['war-chip-tooltip-toggle']);
    },
  },
  (frame) =>
    chipSource(
      frame,
      '\n  <span slot="tooltip">Owner: Core UI · 14 open tasks</span>\n',
      [
        ['label', 'Design system'],
        ['tooltip-delay', '200'],
      ],
    ),
);
