import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F01',
    title: 'Design tokens',
    description:
      'Component tokens restyle spacing, borders, colours and radius.',
    expectedBehavior: 'The pager restyles live.',
    controls: [
      {
        name: 'radius',
        label: 'Radius px',
        type: 'number',
        default: 12,
        min: 0,
        max: 24,
      },
      {
        name: 'gap',
        label: 'Gap px',
        type: 'number',
        default: 8,
        min: 0,
        max: 32,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['numbered', true],
      ]);
      pager.style.setProperty(
        '--war-data-pager-radius',
        `${Number(values.radius)}px`,
      );
      pager.style.setProperty(
        '--war-data-pager-gap',
        `${Number(values.gap)}px`,
      );
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
    ]),
);
