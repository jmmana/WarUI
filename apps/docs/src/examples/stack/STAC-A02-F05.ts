import {
  apply,
  choice,
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F05',
    title: 'Split layout with justify between',
    description:
      'A row with justify between and align center anchors the title at the start and the actions at the end.',
    expectedBehavior:
      'Start and end items stay separated by at least the gap across container widths, and mirror in RTL.',
    controls: [
      num('width', 'Container width (px)', 600, 320, 800),
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['justify', 'between'],
          ['align', 'center'],
          ['gap', 'lg'],
        ],
        3,
        ['Card title', 'Edit', 'Delete'],
      );
      const box1 = box(
        doc,
        `inline-size:${Number(values['width'])}px;max-inline-size:100%;padding:0.5rem`,
        element,
      );
      box1.setAttribute('dir', String(values['dir']));
      target.append(box1);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['justify', 'between'],
      ['align', 'center'],
    ]),
);
