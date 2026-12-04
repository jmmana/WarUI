import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F03',
  title: 'Incremental updates and animation',
  description:
    'updateData() sets several properties in one render. pause() holds rendering while data keeps arriving and resume() applies everything in one render; animate adds the pop only to the changed count and is instant under reduced motion.',
  expectedBehavior: 'Only one render happens when the feed resumes.',
  controls: [
    {
      name: 'rate',
      label: 'Updates while paused',
      type: 'number',
      default: 20,
      min: 1,
      max: 200,
    },
    {
      name: 'animate',
      label: 'Animate changes',
      type: 'boolean',
      default: true,
    },
  ],
  apiName: 'updateData(), animate, pause(), resume()',
  label: '',
  attributes: (v) => [
    ['value', '0'],
    ['animate', Boolean(v.animate) ? 'true' : 'false'],
  ],
  setup: async (el, v) => {
    el.pause();
    const before = el.perf.renders;
    for (let i = 1; i <= Number(v.rate); i += 1) el.value = i;
    await Promise.resolve();
    const held = el.perf.renders - before;
    el.resume();
    await el.updateComplete;
    el.dataset.report = `renders while paused: ${held}\nrenders after resume: ${el.perf.renders - before}\nshown: ${String(el.value)}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '0'],
    ['animate', 'true'],
  ],
  sourceExtra:
    'badge.pause();\nbadge.updateData({ value: 20 });\nbadge.resume();',
});
