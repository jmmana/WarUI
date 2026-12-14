import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F17',
  title: 'Reduced-motion preference handling',
  description: 'With prefers-reduced-motion: reduce every animation is replaced by an instant state change, unless respectReducedMotion is false.',
  expectedBehavior: 'The readout shows whether the OS asks for reduced motion and the effective state; isAnimationEnabled() follows the preference live.',
  controls: [{ name: 'respect', label: 'respectReducedMotion', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.animation = { respectReducedMotion: Boolean(values.respect) };
    const out = addReadout(target);
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const show = () => {
      out.textContent = `prefers-reduced-motion: ${media?.matches ? 'reduce' : 'no-preference'}; animations effective: ${el.extras.isAnimationEnabled()}`;
    };
    media?.addEventListener?.('change', () => setTimeout(show));
    setTimeout(show);
  },
});
