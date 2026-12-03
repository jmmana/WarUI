import {
  action,
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F11',
    title: 'Form skeleton',
    description: 'Label and field placeholders stand in for a loading form.',
    expectedBehavior:
      'Placeholders show while loading and the labeled input appears when loaded.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const label = skeleton(doc, [
        ['variant', 'text'],
        ['lines', '1'],
        ['width', '30%'],
      ]);
      const field = skeleton(doc, [
        ['variant', 'rect'],
        ['height', '2.5rem'],
      ]);
      const real = doc.createElement('label');
      real.textContent = 'Display name ';
      real.append(doc.createElement('input'));
      field.append(real);
      label.loading = field.loading = values.loading === true;
      target.append(
        stack(
          doc,
          label,
          field,
          action(doc, 'Load Form Values', () => {
            label.loading = field.loading = !field.loading;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'rect'],
      ['height', '2.5rem'],
      ['loading', true],
    ]),
);
