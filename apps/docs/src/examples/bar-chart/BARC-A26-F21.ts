import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F21',
  title: 'Meta-framework SSR recipes',
  description: 'ssrRecipes holds Next, Nuxt, SvelteKit and Astro snippets.',
  expectedBehavior: 'Each recipe renders the same markup.',
  code: '  // ssrRecipes.next',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
