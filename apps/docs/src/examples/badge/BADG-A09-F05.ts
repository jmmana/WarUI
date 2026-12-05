import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F05',
  title: 'Many instances on one page',
  description:
    'lazy-parts creates decorative parts (delta, pulse) only when the badge becomes visible, and every badge shares one ResizeObserver and one IntersectionObserver, so the cost per instance stays small.',
  expectedBehavior:
    'The metrics show one shared observer for any number of badges.',
  controls: [
    {
      name: 'count',
      label: 'Instances',
      type: 'number',
      default: 100,
      min: 1,
      max: 500,
    },
  ],
  apiName: 'lazyParts, sharedObservers',
  label: '',
  attributes: (v) => [['value', '1']],
  setup: async (el, v) => {
    const Badge = el.constructor as new () => typeof el;
    const made: (typeof el)[] = [];
    for (let i = 0; i < Number(v.count); i += 1) {
      const extra = new Badge();
      extra.setAttribute('value', String(i));
      extra.setAttribute('delta', '1');
      extra.setAttribute('lazy-parts', '');
      el.after(extra);
      made.push(extra);
    }
    await Promise.all(made.map((item) => item.updateComplete));
    const stats = (
      el.constructor as typeof el.constructor & {
        observerStats(): Record<string, number>;
      }
    ).observerStats();
    const renders = made.reduce((sum, item) => sum + item.perf.renders, 0);
    el.dataset.report = `instances: ${made.length}\nvisibility observers created: ${stats.visibilityObservers}\nrenders per instance: ${(renders / Math.max(1, made.length)).toFixed(1)}`;
    for (const item of made) item.destroy();
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '1'],
    ['lazy-parts', true],
  ],
});
