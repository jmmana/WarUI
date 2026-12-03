import {
  action,
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F09',
    title: 'Gallery tiles',
    description:
      'Proportional placeholders reserve space for gallery thumbnails.',
    expectedBehavior:
      'Six tiles keep the chosen aspect ratio while loading and the gallery appears when loaded.',
    controls: [choice('aspectRatio', 'aspectRatio', '1/1', ['1/1', '4/3'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['variant', 'rect'],
        ['count', '6'],
        ['aspect-ratio', String(values.aspectRatio)],
      ]);
      const tiles = doc.createElement('div');
      tiles.textContent = 'Gallery loaded: 6 images';
      el.append(tiles);
      el.loading = true;
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Toggle Images Loaded', () => {
            el.loading = !el.loading;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'rect'],
      ['count', '6'],
      ['aspect-ratio', '1/1'],
      ['loading', true],
    ]),
);
