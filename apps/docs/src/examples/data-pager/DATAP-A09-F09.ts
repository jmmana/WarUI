import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'compact-below follows the container width; min-size and resize-mode limit it.',
    expectedBehavior: 'The layout adapts without flicker.',
    controls: [
      {
        name: 'width',
        label: 'Width px',
        type: 'number',
        default: 260,
        min: 160,
        max: 800,
      },
      choice('mode', 'Resize mode', 'auto', ['auto', 'none']),
    ],
    render(target, values) {
      const box = target.ownerDocument.createElement('div');
      box.style.inlineSize = `${Number(values.width)}px`;
      box.style.resize = 'horizontal';
      box.style.overflow = 'auto';
      target.append(box);
      dataPager(box, [
        ['total', '500'],
        ['numbered', true],
        ['compact-below', '400'],
        ['min-size', '160'],
        ['resize-mode', String(values.mode)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '500'],
      ['compact-below', '400'],
    ]),
);
