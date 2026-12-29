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

/** Cards with labels, assignees, due dates and progress. */
/** The columns of the work cards. */
export const workColumns = columns;

export const workCards = [
  {
    id: 'a',
    title: 'Draft the release notes',
    columnId: 'todo',
    priority: 'Low',
    labels: [{ text: 'Docs', color: 'royalblue' }],
    assignees: ['Ada Lovelace'],
    dueDate: '2030-03-02',
  },
  {
    id: 'b',
    title: 'Fix the login redirect',
    columnId: 'todo',
    priority: 'High',
    labels: [{ text: 'Bug', color: 'crimson' }],
    assignees: ['Grace Hopper', 'Alan Turing'],
    dueDate: '2020-01-15',
  },
  {
    id: 'c',
    title: 'Plan the onboarding flow',
    columnId: 'todo',
    priority: 'Low',
    labels: ['Design'],
  },
  {
    id: 'd',
    title: 'Migrate the billing job',
    columnId: 'doing',
    priority: 'High',
    labels: [{ text: 'Backend', color: 'seagreen' }],
    assignees: ['Alan Turing'],
    progress: 60,
  },
  {
    id: 'e',
    title: 'Review the audit log',
    columnId: 'doing',
    priority: 'Low',
    progress: 25,
  },
  {
    id: 'f',
    title: 'Ship the dark theme',
    columnId: 'done',
    priority: 'High',
    labels: ['Design'],
    assignees: ['Ada Lovelace'],
    progress: 100,
    completed: true,
  },
];

/** Creates a board of work cards and applies the options an example shows. */
export function createWorkBoard(
  target: HTMLElement,
  options: Partial<WarKanban> = {},
): WarKanban {
  const board = new WarKanban();
  Object.assign(board, { columns, cards: workCards, ...options });
  target.append(board);
  return board;
}

/** Appends a line that reports the board events an example listens to. */
export function createLog(target: HTMLElement): (message: string) => void {
  const log = target.ownerDocument.createElement('p');
  log.setAttribute('role', 'log');
  target.append(log);
  return (message) => {
    log.textContent = message;
  };
}

/** Source tabs of a work-board example. */
export function workSources(options: string): Example['sources'] {
  return kanbanSources(
    `board.cards = ${JSON.stringify(workCards.slice(0, 3))};\n${options}`,
  );
}
