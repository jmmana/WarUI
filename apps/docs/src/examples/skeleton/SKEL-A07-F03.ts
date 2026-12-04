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
    featureId: 'SKEL-A07-F03',
    title: 'Localized loading and completion labels',
    description:
      'The loading and completion strings resolve in the selected locale.',
    expectedBehavior:
      'Loading and completion strings localize immediately into the active locale and are announced politely.',
    controls: [
      choice('locale', 'Locale', 'es', ['en', 'es', 'fr', 'de', 'ar', 'ja']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['locale', String(values.locale)],
          ['loading-label', 'Loading'],
          ['announce-complete', true],
        ],
        profile(doc),
      );
      el.loading = true;
      const note = readout(doc, '');
      const sync = async () => {
        await el.updateComplete;
        note.textContent = `${el.strings.loadingLabel} / ${el.strings.completeLabel}`;
      };
      void sync();
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Load & Complete', () => {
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
      ['locale', 'fr'],
      ['loading-label', 'Loading'],
      ['announce-complete', true],
      ['loading', true],
    ]),
);
