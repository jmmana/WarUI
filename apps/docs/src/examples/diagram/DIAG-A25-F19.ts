import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F19',
  title: 'Motion tokens and reduced-motion support',
  description: 'Duration and easing tokens drive transitions; reduced motion turns them off.',
  expectedBehavior: 'Change the duration and switch the theme: colours cross-fade over the token duration unless the system asks for reduced motion.',
  controls: [
    { name: 'duration', label: 'Duration (ms)', type: 'number', default: 600, min: 0, max: 2000 },
    { name: 'easing', label: 'Easing', type: 'select', default: 'ease-in-out', options: [{ value: 'linear', label: 'linear' }, { value: 'ease-out', label: 'ease-out' }, { value: 'ease-in-out', label: 'ease-in-out' }] }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    el.style.setProperty('--war-diagram-motion-duration', `${Number(values.duration)}ms`);
    el.style.setProperty('--war-diagram-motion-easing', String(values.easing));
    el.themeTransition = true;
    el.theme = 'dark';
  },
});
