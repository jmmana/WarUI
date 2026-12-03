import {
  check,
  choice,
  num,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F06',
    title: 'Inspection helpers',
    description:
      'getVariant(), getLineCount() and isLoading() report the resolved state.',
    expectedBehavior:
      'The readout follows every change of variant, lines and loading at once.',
    controls: [
      choice('variant', 'variant', 'text', [
        'text',
        'rect',
        'circle',
        'card',
        'list-item',
      ]),
      num('lines', 'lines', 3, -2, 25),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['variant', String(values.variant)]]);
      el.lines = Number(values.lines);
      el.loading = values.loading === true;
      const note = readout(
        doc,
        `getVariant(): ${el.getVariant()} | getLineCount(): ${el.getLineCount()} | isLoading(): ${el.isLoading()}`,
      );
      target.append(stack(doc, el, note));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['lines', '3'],
      ['loading', true],
    ]),
);
