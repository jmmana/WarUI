import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F08',
    title: 'Fluid sizing inside flex containers',
    description:
      'fluid sets flex: 1 1 0 so buttons share available space equally while non-fluid buttons preserve intrinsic width with flex-shrink: 0.',
    expectedBehavior:
      'Fluid buttons divide remaining space equally; non-fluid buttons keep their content width and never squash without respecting overflow.',
    controls: [
      check('fluidBack', 'Back fluid', false),
      check('fluidDraft', 'Save draft fluid', true),
      check('fluidPublish', 'Publish fluid', true),
      {
        name: 'containerWidth',
        label: 'Container width (px)',
        type: 'number',
        default: 460,
        min: 200,
        max: 900,
      },
      {
        name: 'gap',
        label: 'Gap (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 24,
      },
      choice('overflow', 'Overflow mode', 'ellipsis', [
        'ellipsis',
        'wrap',
        'clip',
      ]),
    ],
    render(
      target,
      { fluidBack, fluidDraft, fluidPublish, containerWidth, gap, overflow },
    ) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.width = `${Number(containerWidth)}px`;
      row.style.maxWidth = '100%';
      row.style.gap = `${Number(gap)}px`;

      const specs: [string, boolean, string][] = [
        ['Back', fluidBack === true, 'outlined'],
        ['Save draft', fluidDraft === true, 'tonal'],
        ['Publish changes', fluidPublish === true, 'solid'],
      ];

      for (const [text, isFluid, variant] of specs) {
        const el = button(doc, text, [
          ['variant', variant],
          ['overflow', String(overflow)],
        ]);
        if (isFluid) el.setAttribute('fluid', '');
        row.append(el);
      }

      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'Confirm', [
      ['fluid', true],
      ['overflow', 'ellipsis'],
    ]),
);
