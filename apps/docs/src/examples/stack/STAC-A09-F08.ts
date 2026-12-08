import {
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F08',
    title: 'Zero telemetry audit',
    description:
      'The stack makes no network requests while layouts, themes and locales change; the log counts resource entries.',
    expectedBehavior:
      'The log reports 0 new network requests after the changes.',
    controls: [
      choice('theme', 'theme', 'light', ['light', 'dark']),
      choice('locale', 'locale', 'en', ['en', 'es', 'ar']),
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const before = performance.getEntriesByType('resource').length;
      const el = stack(doc, [], 3);
      apply(el, values, ['theme', 'locale', 'gap']);
      const out = readout(doc);
      target.append(el, out);
      void el.updateComplete.then(() => {
        out.textContent = `New network requests: ${performance.getEntriesByType('resource').length - before}`;
      });
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
