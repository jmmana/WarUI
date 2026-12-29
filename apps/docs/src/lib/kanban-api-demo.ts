import {
  getKanbanApi,
  type KanbanApi,
  type KanbanApiEvent,
  type KanbanApiOptions,
  type WarKanban,
} from '@warlockcode/warui';
import { createWorkBoard, workSources } from './kanban-demo.js';

/** A work board with its API, a log of events and buttons that call it. */
export function createApiDemo(
  target: HTMLElement,
  options: Partial<WarKanban> = {},
  apiOptions: KanbanApiOptions = {},
) {
  const bar = target.ownerDocument.createElement('div');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'API actions');
  target.append(bar);
  const board = createWorkBoard(target, options);
  const list = target.ownerDocument.createElement('ol');
  list.setAttribute('role', 'log');
  list.setAttribute('aria-label', 'Event log');
  target.append(list);
  const log = (message: string): void => {
    const item = target.ownerDocument.createElement('li');
    item.textContent = message;
    list.append(item);
    while (list.children.length > 12) list.firstChild!.remove();
  };
  const api = getKanbanApi(board, apiOptions);
  return {
    board,
    log,
    api,
    /** Writes the named events to the log. */
    watch(types: string, format = getSummary): void {
      void api.then((value) => {
        for (const type of types.split(' '))
          value.on(type, (event) => log(format(event)));
      });
    },
    /** Adds a button that calls the API and logs what it answers. */
    addButton(label: string, run: (api: KanbanApi) => unknown): void {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = async () => {
        try {
          const answer = await run(await api);
          if (answer !== undefined) log(JSON.stringify(answer));
        } catch (error) {
          log(String(error));
        }
      };
      bar.append(button);
    },
  };
}

/** One line per event: its name, its origin and what it is about. */
export function getSummary(event: KanbanApiEvent): string {
  return `${event.type} (${event.origin}) ${JSON.stringify(event.detail).slice(0, 120)}`;
}

/** Source tabs of an API example. */
export function apiSources(code: string) {
  return workSources(
    `// import { getKanbanApi } from '@warlockcode/warui';\nconst api = await getKanbanApi(board);\n${code}`,
  );
}
