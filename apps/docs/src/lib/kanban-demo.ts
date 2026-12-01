import { WarKanban, type KanbanColumn } from '@warlockcode/warui';
import type { Example } from './examples.js';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const cards = columns.flatMap(({ id, title }, index) =>
  Array.from({ length: [4, 2, 3][index] ?? 0 }, (_, card) => ({
    id: `${id}-${card + 1}`,
    title: `${title} task ${card + 1}`,
    columnId: id,
  })),
);

export function createKanban(
  target: HTMLElement,
  definitions: readonly KanbanColumn[] = columns,
): WarKanban {
  const board = new WarKanban();
  board.columns = definitions;
  board.cards = cards;
  target.append(board);
  return board;
}

export function kanbanSources(options: string): Example['sources'] {
  const script = `import '@warlockcode/warui';
const board = document.querySelector('war-kanban');
board.columns = ${JSON.stringify(columns)};
board.cards = ${JSON.stringify(cards)};
${options}`;
  return {
    html: `<war-kanban></war-kanban>\n<script type="module">\n${script}\n</script>`,
    react: `// Attach to the custom element in a React effect.\n${script}`,
    angular: `// Attach to the custom element after the Angular view initializes.\n${script}`,
    vue: `// Attach to the custom element from Vue's mounted hook.\n${script}`,
    blazor: `// Run in a JavaScript module called through Blazor interop.\n${script}`,
  };
}

export function scrollPanel(target: HTMLElement): HTMLElement {
  const panel = target.ownerDocument.createElement('div');
  panel.style.cssText = 'max-block-size:12rem; overflow:auto;';
  target.append(panel);
  return panel;
}
