import { workCards, workColumns } from './kanban-demo.js';

interface Request {
  columnId: string;
  query?: { search?: string };
}

/** A slow search backend that writes down what it was asked and what became of it. */
export function createSearchAdapter(
  log: (line: string) => void,
  getLatency: () => number,
  isDeaf = false,
) {
  return {
    loadColumns: () => workColumns,
    loadItems: async (
      { columnId, query }: Request,
      { signal }: { signal: AbortSignal },
    ) => {
      const needle = (query?.search ?? '').toLowerCase();
      log(`Ask ${columnId} ${JSON.stringify(query ?? {})}`);
      await new Promise((resolve) => setTimeout(resolve, getLatency()));
      if (signal.aborted) {
        log(`${isDeaf ? 'Stale answer for' : 'Aborted'} ${columnId}`);
        if (!isDeaf) throw new DOMException('Aborted', 'AbortError');
      } else log(`Answer ${columnId}`);
      return workCards.filter(
        (card) =>
          card.columnId === columnId &&
          card.title.toLowerCase().includes(needle),
      );
    },
  };
}
