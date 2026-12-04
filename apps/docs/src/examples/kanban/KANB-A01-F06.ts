import {
  createKanban,
  kanbanSources,
  scrollPanel,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F06',
  title: 'Add a board header',
  description:
    'Render a heading or toolbar above the horizontal column scroller.',
  expectedBehavior:
    'The header stays aligned to the viewport during horizontal scrolling. In sticky mode it stays at the top as the panel scrolls.',
  status: 'experimental',
  controls: [
    {
      name: 'show',
      label: 'Show board header',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'sticky',
      label: 'Sticky header',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'preset',
      label: 'Header preset',
      type: 'select',
      default: 'toolbar',
      options: [
        { value: 'title', label: 'Title only' },
        { value: 'toolbar', label: 'Toolbar' },
        { value: 'custom', label: 'Custom summary' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'headerTemplate',
      description:
        'A callback returning trusted DOM, a Lit template or null. Receives board totals.',
    },
    {
      kind: 'Property',
      name: 'showHeader / headerSticky',
      type: 'boolean',
      description:
        'Controls visibility and position within the nearest vertical scroll viewport.',
    },
  ],
  sources: kanbanSources(
    'board.showHeader = true;\nboard.headerTemplate = () => Object.assign(document.createElement("h2"), {textContent: "Delivery board"});',
  ),
  render(target, values) {
    const panel = scrollPanel(target);
    const board = createKanban(panel);
    board.columns = [
      ...board.columns,
      { id: 'review', title: 'Review' },
      { id: 'qa', title: 'QA' },
      { id: 'backlog', title: 'Backlog' },
    ];
    board.showHeader = Boolean(values.show);
    board.headerSticky = Boolean(values.sticky);
    const doc = target.ownerDocument;
    const toolbar = doc.createElement('div');
    const title = doc.createElement('h2');
    title.textContent = 'Delivery board';
    toolbar.append(title);
    if (values.preset === 'toolbar') {
      const search = doc.createElement('input');
      search.type = 'search';
      search.setAttribute('aria-label', 'Filter cards');
      const cards = board.cards;
      search.oninput = () => {
        const query = search.value.toLowerCase();
        board.cards = cards.filter((card) =>
          card.title.toLowerCase().includes(query),
        );
      };
      const add = doc.createElement('button');
      add.textContent = 'Add column';
      add.onclick = () => {
        const index = board.columns.length + 1;
        board.columns = [
          ...board.columns,
          { id: `extra-${index}`, title: `Column ${index}` },
        ];
      };
      toolbar.append(search, add);
    }
    board.headerTemplate = ({ totals }) => {
      if (values.preset === 'custom')
        title.textContent = `Delivery board · ${totals.totalCards} cards`;
      return toolbar;
    };
  },
} satisfies Example;
