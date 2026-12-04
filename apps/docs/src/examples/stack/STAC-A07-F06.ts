import {
  apply,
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
    featureId: 'STAC-A07-F06',
    title: 'Locale-aware count formatting',
    description:
      'getFormattedCount() and getCountText() format the count with Intl.NumberFormat for the resolved locale; a malformed locale falls back safely.',
    expectedBehavior:
      'Digits and grouping separators follow the selected locale, for example 1,200 / 1.200 / ١٬٢٠٠.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'fr-FR', 'ar-SA']),
      num('count', 'Item count', 1200, 0, 1000000),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'xs']], 2);
      apply(element, values, ['locale']);
      const count = Number(values.count ?? 1200);
      const status = readout(doc);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element, status));
      status.textContent = `${element.getFormattedCount(count)} — ${element.getCountText(count)}`;
    },
  },
  (frame) => stackSource(frame, '', [['locale', 'de-DE']]),
);
