import {
  action,
  check,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F10',
    title: 'Empty fallback',
    description: 'A standalone skeleton with no children clears cleanly.',
    expectedBehavior:
      'Placeholders show when loading is on and clear without errors when it is off.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '2']]);
      el.loading = values.loading === true;
      const note = readout(doc, '');
      const sync = () => {
        note.textContent = `loading: ${el.loading} | placeholders: ${el.getPlaceholderCount()} | aria-busy: ${el.getAttribute('aria-busy')}`;
      };
      el.updateComplete.then(sync);
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Toggle Loading', async () => {
            el.loading = !el.loading;
            await el.updateComplete;
            sync();
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['lines', '2'],
      ['loading', true],
    ]),
);
