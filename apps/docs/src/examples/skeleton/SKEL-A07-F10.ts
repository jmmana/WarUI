import {
  check,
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
    featureId: 'SKEL-A07-F10',
    title: 'Localized aria-busy across locale switches',
    description:
      'Switching the locale updates the loading label while aria-busy stays accurate.',
    expectedBehavior:
      'Localized strings update immediately while the loading state and aria-busy are preserved.',
    controls: [
      choice('locale', 'Locale', 'en', ['en', 'es', 'fr', 'de']),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['locale', String(values.locale)],
          ['loading-label', 'Loading'],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      const note = readout(doc, '');
      void el.updateComplete.then(() => {
        note.textContent = `aria-busy: ${el.getAttribute('aria-busy')} / ${el.loadingText}`;
      });
      target.append(stack(doc, el, note));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['locale', 'es'],
      ['loading-label', 'Loading'],
      ['loading', true],
    ]),
);
