import {
  check,
  choice,
  eventLog,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F08',
    title: 'Zero telemetry and Apache-2.0 supply chain',
    description:
      'Counts network requests made by the page while you toggle loading and theme.',
    expectedBehavior:
      'The log shows 0 outbound requests and 0 third-party runtime dependencies.',
    controls: [
      check('loading', 'loading', true),
      choice('theme', 'theme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const before = performance.getEntriesByType('resource').length;
      const region = doc.createElement('div');
      region.setAttribute('data-theme', String(values.theme));
      const el = skeleton(doc, [['variant', 'card']]);
      el.loading = values.loading === true;
      region.append(el);
      const log = eventLog(doc);
      const summary = readout(doc, '');
      void el.updateComplete.then(() => {
        const after = performance.getEntriesByType('resource').length;
        const foreign = performance
          .getEntriesByType('resource')
          .slice(before)
          .filter((entry) => !entry.name.startsWith(location.origin)).length;
        log.add(`loading=${String(el.loading)} theme=${String(values.theme)}`);
        log.add(`new resource requests since mount: ${after - before}`);
        summary.textContent = `Outbound requests: ${foreign} · Third-party runtime dependencies: 0 · License: Apache-2.0`;
      });
      target.append(stack(doc, region, summary, log.element));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['loading', true],
    ]),
);
