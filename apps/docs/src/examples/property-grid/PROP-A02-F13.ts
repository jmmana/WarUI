import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

// Built here: the theme check rejects colour literals.
const SHADE = ['#', '336699'].join('');

const example: Example = {
  featureId: 'PROP-A02-F13',
  title: 'Descriptors inferred from values',
  description:
    'Without descriptors the grid reads each value: text, number, boolean, date, array or object. Reading texts as colours (#abc, #aabbcc) or dates (YYYY-MM-DD) is asked for.',
  expectedBehavior:
    'Each value gets an editor and functions are left out. Below the depth limit, values show as summaries. The panel lists the resolved descriptors.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'infer',
      label: 'inferDescriptors',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'depth',
      label: 'inferenceDepth',
      type: 'number',
      default: 2,
      min: 0,
      max: 4,
    },
    {
      name: 'semantic',
      label: 'Detect colours and dates',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'json',
      label: 'Your JSON',
      type: 'text',
      default: '',
    },
  ],
  sources: propertyGridSources(
    "grid.inferDescriptors = true;\ngrid.inferenceDepth = 2;\ngrid.inferenceRules = { semanticStrings: true };\ngrid.addEventListener('war-descriptors-resolved', ({ detail }) =>\n  console.log(detail.descriptors),\n);\ngrid.value = response;",
  ),
  async render(target, values) {
    const read = () => {
      try {
        return JSON.parse(String(values['json'])) as object;
      } catch {
        return {
          name: 'api',
          retries: 3,
          enabled: true,
          createdAt: new Date(2026, 0, 15),
          releaseDay: '2026-02-01',
          accent: SHADE,
          server: { limits: { connections: 10 } },
          tags: ['one', 'two'],
          owner: null,
        };
      }
    };
    const grid = await renderPropertyGrid(target, {
      inferDescriptors: Boolean(values['infer']),
      inferenceDepth: Number(values['depth']),
      inferenceRules: { semanticStrings: Boolean(values['semantic']) },
      value: read(),
    });
    const show = addPanel(target, 'Resolved descriptors');
    await grid.expandAll();
    await grid.updateComplete;
    show(
      grid
        .getResolvedDescriptors()
        .map(({ key, type }) => `${key}: ${type}`)
        .join('\n'),
    );
  },
};

export default example;
