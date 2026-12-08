import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, {\n      tree: { defaultExpandedLevel: 1, persistence: { key: 'war-grid-demo-tree', adapter: { get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) } } },\n    });\n    const out = demo.code('Expansion state');\n    kit.on('expansionStateChanged', (state) => (out.textContent = JSON.stringify(state)));\n    void kit.restore().then(() => (out.textContent = JSON.stringify(kit.getExpansionState())));\n    demo.button('Forget saved state', () => localStorage.removeItem('war-grid-demo-tree'));";

export default {
  featureId: 'GRID-A17-F15',
  title: 'Expansion state persistence',
  description:
    'Serializes the tree expansion state and the open detail state into a compact object keyed by stable row ids. Applications can save it to storage or a URL and restore it later. Restoring tolerates missing ids and lazily loaded paths.',
  expectedBehavior:
    'The open nodes are saved to this browser after each change, so reloading the page restores them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getExpansionState',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'setExpansionState',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "expansionStatePersistence ('none' | 'localStorage' | 'sessionStorage' | custom adapter)",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'persistenceKey',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        defaultExpandedLevel: 1,
        persistence: {
          key: 'war-grid-demo-tree',
          adapter: {
            get: (k) => localStorage.getItem(k),
            set: (k, v) => localStorage.setItem(k, v),
          },
        },
      },
    });
    const out = demo.code('Expansion state');
    kit.on(
      'expansionStateChanged',
      (state) => (out.textContent = JSON.stringify(state)),
    );
    void kit
      .restore()
      .then(() => (out.textContent = JSON.stringify(kit.getExpansionState())));
    demo.button('Forget saved state', () =>
      localStorage.removeItem('war-grid-demo-tree'),
    );
  },
} satisfies Example;
