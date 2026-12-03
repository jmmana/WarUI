import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F04',
    title: 'Thickness and length',
    description:
      'Set the thickness with a token or pixels and an optional fixed or percent length.',
    expectedBehavior: 'A shorter line is centred; thickness grows the stroke.',
    controls: [
      choice('thickness', 'Thickness', 'medium', [
        'thin',
        'medium',
        'thick',
        '8',
      ]),
      choice('length', 'Length', '50%', ['100%', '50%', '120px']),
    ],
    render(target, { thickness, length }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['thickness', String(thickness)],
        ['length', String(length)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['thickness', 'medium'],
      ['length', '50%'],
    ]),
);
