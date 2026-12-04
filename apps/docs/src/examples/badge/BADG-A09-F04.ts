import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F04',
  title: 'Memory and cleanup',
  description:
    'Disconnecting the badge cancels its timers, observers and listeners. destroy() removes it, clears its log and returns focus to focusReturn. Repeated mounting leaves no shared observer targets behind.',
  expectedBehavior:
    'Observer targets return to their baseline after every cycle.',
  controls: [
    {
      name: 'cycles',
      label: 'Mount cycles',
      type: 'number',
      default: 25,
      min: 1,
      max: 200,
    },
  ],
  apiName: 'disconnectedCallback, destroy()',
  label: '',
  attributes: (v) => [['value', '1']],
  setup: async (el, v) => {
    const before = (
      el.constructor as typeof el.constructor & {
        observerStats(): Record<string, number>;
      }
    ).observerStats();
    const Badge = el.constructor as new () => typeof el;
    for (let i = 0; i < Number(v.cycles); i += 1) {
      const extra = new Badge();
      extra.setAttribute('lazy-parts', '');
      extra.setAttribute('resize-mode', 'observe');
      el.after(extra);
      await extra.updateComplete;
      extra.destroy();
    }
    const after = (
      el.constructor as typeof el.constructor & {
        observerStats(): Record<string, number>;
      }
    ).observerStats();
    el.dataset.report = `cycles: ${String(v.cycles)}\nresize targets: ${before.resizeTargets} -> ${after.resizeTargets}\nvisibility targets: ${before.visibilityTargets} -> ${after.visibilityTargets}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '1']],
  sourceExtra: 'badge.destroy(); // removes it and returns focus',
});
