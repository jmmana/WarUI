import {
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

const SIZES = [
  ['xs', '4px'],
  ['sm', '8px'],
  ['md', '12px'],
  ['lg', '24px'],
  ['xl', '32px'],
] as const;

export default stackExample(
  {
    featureId: 'STAC-A04-F08',
    title: 'Responsive spacing scale across mobile, tablet and desktop',
    description:
      'The gap presets xs, sm, md, lg and xl give five distinct, consistent spacing steps.',
    expectedBehavior: 'Each preset displays its distinct spacing rhythm.',
    controls: [
      choice('axis', 'Axis', 'column', ['column', 'row']),
      choice('divider', 'Divider', 'off', ['off', 'on']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const row = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'md'],
          ['wrap', true],
        ],
        0,
      );
      for (const [name, px] of SIZES) {
        const element = stack(
          doc,
          [
            ['axis', String(values['axis'])],
            ['gap', name],
            ['divider', values['divider'] === 'on'],
          ],
          3,
          ['A', 'B', 'C'],
        );
        const label = readout(doc, `${name} = ${px}`);
        row.append(box(doc, 'padding:0.5rem', label, element));
      }
      target.append(row);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['gap', 'lg'],
      ['divider', true],
    ]),
);
