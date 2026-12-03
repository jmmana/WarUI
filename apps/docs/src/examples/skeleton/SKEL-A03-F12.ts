import {
  action,
  choice,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F12',
    title: 'Placeholder teardown',
    description: 'No placeholder remains once loading ends.',
    expectedBehavior:
      'The active placeholder count drops to 0 when loaded and returns when loading restarts.',
    controls: [
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['count', '2'],
          ['animation', String(values.animation)],
        ],
        profile(doc),
      );
      el.loading = true;
      const note = readout(doc, '');
      const sync = async () => {
        await el.updateComplete;
        note.textContent = `active placeholders: ${el.getPlaceholderCount()}`;
      };
      void sync();
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Complete Load', () => {
            el.loading = false;
            void sync();
          }),
          action(doc, 'Reset', () => {
            el.loading = true;
            void sync();
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['count', '2'],
      ['loading', true],
    ]),
);
