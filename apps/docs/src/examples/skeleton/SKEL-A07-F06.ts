import {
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
    featureId: 'SKEL-A07-F06',
    title: 'Locale-aware count placeholders',
    description:
      'The {count} placeholder of the labels is formatted with Intl.NumberFormat for the locale.',
    expectedBehavior:
      'The numeric count formats cleanly according to the selected locale.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'ar-SA']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['locale', String(values.locale)],
          ['loading-label', 'Loading {count} rows'],
          ['label-count', '1250'],
        ],
        profile(doc),
      );
      el.loading = true;
      const note = readout(doc, '');
      void el.updateComplete.then(() => {
        note.textContent = el.loadingText;
      });
      target.append(stack(doc, el, note));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['locale', 'de-DE'],
      ['loading-label', 'Loading {count} rows'],
      ['label-count', '1250'],
      ['loading', true],
    ]),
);
