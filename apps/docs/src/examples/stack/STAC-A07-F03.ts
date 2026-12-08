import {
  apply,
  check,
  choice,
  frame as box,
  num,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A07-F03',
    title: 'Localized UI and announcement strings',
    description:
      'Built-in strings for 20 languages; locale, a partial i18n override, WarUIConfig, the nearest lang ancestor and WarStack.registerLocale() choose the text.',
    expectedBehavior:
      'The count and status text translate immediately into the selected locale; unknown locales fall back to English.',
    controls: [
      choice('locale', 'Locale', 'es', ['en', 'es', 'fr', 'de', 'ar', 'ja']),
      num('count', 'Items', 3, 0, 12),
      check('announce-count-changes', 'Announce count', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const count = Number(values.count ?? 3);
      const labels = Array.from({ length: count }, (_, i) => `Item ${i + 1}`);
      const element = stack(doc, [['gap', 'xs']], count, labels);
      apply(element, values, ['locale', 'announce-count-changes']);
      const status = readout(doc);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element, status));
      status.textContent = `${element.resolvedLocale}: ${element.getCountText()}`;
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['locale', 'es'],
      ['announce-count-changes', true],
    ]),
);
