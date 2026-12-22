import type { Example } from '../../lib/examples.js';

const MARKUP = `<war-tree-view label="Sections">
  <ul>
    <li data-expanded>Guides
      <ul>
        <li><a href="#install">Install</a></li>
        <li><a href="#theming">Theming</a></li>
      </ul>
    </li>
    <li data-disabled>Drafts</li>
  </ul>
</war-tree-view>`;

const example: Example = {
  featureId: 'TREE-A01-F05',
  title: 'Nested list in the page',
  description:
    'Write the tree as a list inside the element; it is read without any script data.',
  expectedBehavior: 'The list becomes a tree with the same links.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: {
    html: MARKUP,
    react: MARKUP,
    angular: MARKUP,
    vue: MARKUP,
    blazor: MARKUP,
  },
  async render(target) {
    await import('@warlockcode/warui/components/tree-view/war-tree-view');
    target.innerHTML = MARKUP;
  },
};

export default example;
