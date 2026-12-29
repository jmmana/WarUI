import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F15',
  title: 'Expand and collapse by path',
  description: 'Open and close headings and objects from code.',
  expectedBehavior:
    'Expand all stops at maxDepth; collapse all keeps the listed headings.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'path', label: 'Path', type: 'text', default: 'font' },
    { name: 'depth', label: 'maxDepth', type: 'number', default: 1 },
    { name: 'keep', label: 'keep', type: 'text', default: 'Common' },
  ],
  sources: apiSources(
    "await api.expandPath('font.size');\nawait api.collapsePath('font');\nawait api.toggleExpand('font');\nawait api.expandAll({ maxDepth: 2 });\nawait api.collapseAll({ keep: ['Common'] });\napi.isExpanded('font');",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    const path = String(values['path']);
    for (const [label, run] of [
      ['Expand', api.expandPath],
      ['Collapse', api.collapsePath],
      ['Toggle', api.toggleExpand],
    ] as const)
      addButton(target, label, async () => {
        await run(path);
        log(`${path} expanded: ${api.isExpanded(path)}`);
      });
    addButton(target, 'Expand all', () =>
      api.expandAll({ maxDepth: Number(values['depth']) }),
    );
    addButton(target, 'Collapse all', () =>
      api.collapseAll({ keep: [String(values['keep'])] }),
    );
  },
};

export default example;
