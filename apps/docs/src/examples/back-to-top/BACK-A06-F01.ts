import { backToTopDesignExample } from '../../lib/back-to-top-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F01',
  title: 'Design token editor',
  description: 'Change a named token and see it cascade to the live button.',
  expectedBehavior: 'The button restyles immediately without selectors or extra specificity.',
  controls: [{ name: 'radius', label: 'Radius', type: 'text', default: '1rem' }],
  attributes: [],
  source: [],
  api: [{ kind: 'CSS custom property', name: '--war-back-to-top-radius', type: 'length', description: 'Controls the base button radius.' }],
  configure(demo, values, target) {
    const radius = String(values.radius ?? '1rem');
    demo.button.style.setProperty('--war-back-to-top-radius', radius);
    const output = target.ownerDocument.createElement('code');
    output.textContent = `--war-back-to-top-radius: ${radius};`;
    target.append(output);
  },
});
