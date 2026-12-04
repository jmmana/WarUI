import {
  action,
  check,
  choice,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

const SETTINGS: Record<string, [string, string]> = {
  'en-US / ltr': ['en-US', 'ltr'],
  'ar-SA / rtl': ['ar-SA', 'rtl'],
  'es-ES / ltr': ['es-ES', 'ltr'],
};

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F04',
    title: 'Runtime lang and dir reactivity',
    description:
      'A card skeleton follows lang and dir changes of its ancestor while it keeps loading.',
    expectedBehavior:
      'Mirrors and localizes immediately without losing the loading state.',
    controls: [
      choice('setting', 'lang / dir', 'en-US / ltr', Object.keys(SETTINGS)),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const [lang, dir] = SETTINGS[String(values.setting)] ?? ['en-US', 'ltr'];
      const box = doc.createElement('div');
      box.lang = lang as string;
      box.dir = dir as string;
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['loading-label', 'Loading'],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      box.append(el);
      const note = readout(doc, '');
      const sync = async () => {
        await new Promise((done) => setTimeout(done, 0));
        await el.updateComplete;
        note.textContent = `${el.resolvedLocale} / ${el.resolvedDirection} / loading: ${el.loading}`;
      };
      void sync();
      target.append(
        stack(
          doc,
          box,
          note,
          action(doc, 'Toggle dir', () => {
            box.dir = box.dir === 'rtl' ? 'ltr' : 'rtl';
            void sync();
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['dir', 'auto'],
      ['loading', true],
    ]),
);
