import type { Example } from '../../lib/examples.js';
import { renderGridGuide } from '../../lib/tree-view-grid-guide.js';
import { formatRuleTable } from '../../lib/tree-view-grid-rules.js';

const source = `<!-- A guide of this documentation, not a component. -->
<war-tree-grid></war-tree-grid>
<war-grid></war-grid>`;

const example: Example = {
  featureId: 'TREE-A17-F27',
  title: 'Tree grid or data grid: a decision guide',
  description:
    'Answer six questions about your data and get a recommendation, with its reasons, its trade-offs and a matching preview.',
  expectedBehavior:
    'The advice changes with each answer and names the rule it used. The answers stay in the page address, so it can be shared.',
  status: 'stable',
  controls: [],
  staticHtml: formatRuleTable(),
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render: renderGridGuide,
};

export default example;
