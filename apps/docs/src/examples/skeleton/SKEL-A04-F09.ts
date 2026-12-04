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
    featureId: 'SKEL-A04-F09',
    title: 'Safe without ResizeObserver',
    description:
      'Container observation is guarded; without ResizeObserver the skeleton falls back to the window width.',
    expectedBehavior:
      'Renders and updates cleanly without throwing when ResizeObserver is absent.',
    controls: [
      check('observer', 'ResizeObserver available', true),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const host = globalThis as { ResizeObserver?: unknown };
      const original = host.ResizeObserver;
      if (values.observer !== true) host.ResizeObserver = undefined;
      let el: ReturnType<typeof skeleton>;
      let status: string;
      try {
        el = skeleton(doc, [
          ['variant', 'text'],
          ['responsive-lines', '{"base":2,"md":4}'],
        ]);
        el.loading = values.loading === true;
        target.append(el);
        status = 'No error';
      } catch (error) {
        el = skeleton(doc);
        status = `Error: ${String(error)}`;
      } finally {
        host.ResizeObserver = original;
      }
      const note = readout(
        doc,
        `ResizeObserver: ${values.observer === true ? 'available' : 'unavailable'} · ${status}`,
      );
      const box = stack(doc, note);
      box.append(
        action(doc, 'Toggle Loading', () => {
          el.loading = !el.loading;
        }),
      );
      target.append(box);
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['responsive-lines', '{"base":2,"md":4}'],
    ]),
);
