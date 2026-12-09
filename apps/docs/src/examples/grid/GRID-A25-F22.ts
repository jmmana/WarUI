import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `<div data-war-motion="reduced" style="--war-motion-duration-fast: 400ms">
  <war-grid></war-grid>
</div>`;

export default {
  featureId: 'GRID-A25-F22',
  title: 'Motion tokens and reduced motion',
  description:
    'Row hover timing comes from motion tokens and respects reduced motion.',
  expectedBehavior:
    'Hovering a row fades its background at the chosen speed, or changes at once when motion is reduced.',
  controls: [
    {
      name: 'motion',
      label: 'Motion',
      type: 'select',
      default: 'auto',
      options: [
        { value: 'auto', label: 'System setting' },
        { value: 'reduced', label: 'Reduced' },
        { value: 'full', label: 'Full' },
      ],
    },
  ],
  api: [
    {
      kind: 'CSS',
      name: '--war-motion-duration-fast',
      description: 'Duration of the row transition.',
    },
    {
      kind: 'Property',
      name: 'data-war-motion',
      description: 'reduced or full on an ancestor.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    target.dataset.warMotion = String(values.motion);
    target.style.setProperty('--war-motion-duration-fast', '400ms');
    mountGridDemo(target, { grid: createPeopleGrid(20), height: 300 });
  },
} satisfies Example;
