import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F08',
  title: 'Customize column headers and footers',
  description: 'Add column menus and quick-add controls with templates.',
  expectedBehavior:
    'The custom template applies across the board. Review uses its own header. Adding cards updates each column count and accessible name.',
  status: 'experimental',
  controls: [
    {
      name: 'custom',
      label: 'Custom column headers',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'counts',
      label: 'Show column counts',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'footer',
      label: 'Show quick-add footers',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columnHeaderTemplate / columnFooterTemplate',
      description:
        'Callbacks receive column, cardCount and isCollapsed. Trusted DOM nodes and Lit templates are supported.',
    },
    {
      kind: 'Property',
      name: 'columns[].headerTemplate / columns[].footerTemplate',
      description:
        'Overrides the corresponding board-level callback for one column.',
    },
    {
      kind: 'Property',
      name: 'showColumnCount',
      type: 'boolean',
      description:
        'Includes the card count in the default heading and accessible group name.',
    },
  ],
  sources: kanbanSources(
    'board.showColumnCount = true;\nboard.columnHeaderTemplate = ({column, cardCount}) => Object.assign(document.createElement("h2"), {textContent: column.title + ": " + cardCount});',
  ),
  render(target, values) {
    const doc = target.ownerDocument;
    const board = createKanban(target);
    board.showColumnCount = Boolean(values.counts);
    board.columns = [
      ...board.columns,
      {
        id: 'review',
        title: 'Review',
        headerTemplate: values.custom
          ? ({ cardCount }) => {
              const heading = doc.createElement('h2');
              heading.textContent = `Review queue${values.counts ? ` (${cardCount})` : ''}`;
              return heading;
            }
          : undefined,
      },
    ];
    if (values.custom) {
      board.columnHeaderTemplate = ({ column, cardCount }) => {
        const details = doc.createElement('details');
        const summary = doc.createElement('summary');
        summary.textContent = `● ${column.title}${values.counts ? ` (${cardCount})` : ''}`;
        details.append(summary, doc.createTextNode(`Column ID: ${column.id}`));
        return details;
      };
    }
    let next = 1;
    if (values.footer) {
      board.columnFooterTemplate = ({ column }) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = `Add card to ${column.title}`;
        button.onclick = () => {
          const id = next++;
          board.cards = [
            ...board.cards,
            { id: `added-${id}`, title: `New task ${id}`, columnId: column.id },
          ];
          void board.updateComplete.then(() => {
            board.shadowRoot
              ?.querySelectorAll('button')
              .forEach((candidate) => {
                if (candidate.textContent === button.textContent)
                  candidate.focus();
              });
          });
        };
        return button;
      };
    }
  },
} satisfies Example;
