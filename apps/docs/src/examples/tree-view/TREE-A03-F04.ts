import { check } from '../../lib/element-example.js';
import {
  createExpandExample,
  parseKeys,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F04',
  title: 'Controlled expansion',
  description: 'The application owns the open keys and answers each request.',
  expectedBehavior:
    'The tree shows the typed keys; with reject on, clicks change nothing.',
  script:
    "tree.expandedKeys = ['src'];\n  tree.addEventListener('war-expanded-change', (e) => (tree.expandedKeys = e.detail.expandedKeys));",
  controls: [
    {
      name: 'keys',
      label: 'expandedKeys (commas)',
      type: 'text',
      default: 'src',
    },
    check('reject', 'Reject changes'),
  ],
  properties: (values) => ({ expandedKeys: parseKeys(values.keys) }),
  setup: (tree, values, report) => {
    tree.addEventListener('war-expanded-change', (event) => {
      const { expandedKeys, reason } = (event as CustomEvent).detail;
      report(`asked ${reason}: ${JSON.stringify(expandedKeys)}`);
      if (values.reject !== true) tree.expandedKeys = expandedKeys;
    });
  },
});
