import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F05',
  title: 'Motion tokens and reduced-motion support',
  description: 'Motion tokens, and none when motion is reduced.',
  expectedBehavior: 'Slow tokens stretch the animation; reduce removes it.',
  code: 'war-toaster {\n  --war-toast-duration-enter: 900ms;\n}',
  run({ toast, region, button }) {
    region.style.setProperty('--war-toast-duration-enter', '900ms');
    for (const value of ['system', 'reduce'])
      button(value, () => {
        region.setAttribute('motion', value);
        toast(`motion: ${value}`, { duration: 2500 });
      });
  },
});
