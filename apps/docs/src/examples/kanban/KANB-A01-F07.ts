import {
  createKanban,
  kanbanSources,
  scrollPanel,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F07',
  title: 'Add a board footer with live totals',
  description: 'Summarize the visible board cards by column.',
  expectedBehavior:
    'Adding a card updates the total and column counts. The sticky footer remains visible while scrolling.',
  status: 'experimental',
  controls: [
    {
      name: 'show',
      label: 'Show board footer',
      type: 'checkbox',
      default: true,
    },
    { name: 'sticky', label: 'Sticky footer', type: 'checkbox', default: true },
    {
      name: 'announce',
      label: 'Announce footer updates',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'footerTemplate',
      description:
        'Receives totals.totalCards and totals.perColumn for rendered columns.',
    },
    {
      kind: 'Property',
      name: 'showFooter / footerSticky / announceFooter',
      type: 'boolean',
      description:
        'Controls visibility, sticky positioning and polite announcements.',
    },
  ],
  sources: kanbanSources(
    'board.showFooter = true;\nboard.footerTemplate = ({totals}) => Object.assign(document.createElement("p"), {textContent: String(totals.totalCards)});',
  ),
  render(target, values) {
    const doc = target.ownerDocument;
    const add = doc.createElement('button');
    add.textContent = 'Add a card';
    target.append(add);
    const board = createKanban(scrollPanel(target));
    board.showFooter = Boolean(values.show);
    board.footerSticky = Boolean(values.sticky);
    board.announceFooter = Boolean(values.announce);
    const summary = doc.createElement('div');
    board.footerTemplate = ({ totals }) => {
      const counts = board.columns.map(
        (column) => `${column.title}: ${totals.perColumn.get(column.id) ?? 0}`,
      );
      summary.textContent = `Total: ${totals.totalCards} cards · ${counts.join(' · ')}`;
      return summary;
    };
    add.onclick = () => {
      const id = board.cards.length + 1;
      const column = board.columns[id % board.columns.length];
      if (column)
        board.cards = [
          ...board.cards,
          { id: `new-${id}`, title: `Task ${id}`, columnId: column.id },
        ];
    };
  },
} satisfies Example;
