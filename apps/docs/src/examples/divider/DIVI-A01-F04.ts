import {
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F04',
    title: 'Thickness and length',
    description:
      'Sets thickness in tokens or pixels and an optional fixed or percent length. Alignment is configurable.',
    expectedBehavior:
      'The thickness slider changes the line weight in pixels (0 draws no line, values above 64 are clamped). The length slider sets a percent length; the line is aligned to the start, centre or end of its container.',
    controls: [
      { name: 'thickness', label: 'Thickness (px)', type: 'number', default: 4, min: 0, max: 16 },
      { name: 'length', label: 'Length (%)', type: 'number', default: 60, min: 0, max: 100 },
      {
        name: 'align',
        label: 'Alignment',
        type: 'select',
        default: 'center',
        options: [
          { value: 'start', label: 'start' },
          { value: 'center', label: 'center' },
          { value: 'end', label: 'end' },
        ],
      },
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'thickness',
        type: "'thin' | 'medium' | 'thick' | number | `${number}px`",
        description:
          'Token (multiples of --war-border-width) or pixels, clamped to 0–64. Invalid values use the default thickness.',
      },
      {
        kind: 'Attribute',
        name: 'length',
        type: '`${number}px` | `${number}%`',
        description:
          'Fixed or percent length (percent clamped to 0–100). Invalid values fill the container.',
      },
      {
        kind: 'Attribute',
        name: 'align',
        type: "'start' | 'center' | 'end'",
        description: 'Position of a shorter line. Defaults to start.',
      },
    ],
    render(target, { thickness, length, align }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', String(thickness)],
            ['length', `${length}%`],
            ['align', String(align)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['thickness', '4'],
      ['length', '60%'],
      ['align', 'center'],
    ]),
);
