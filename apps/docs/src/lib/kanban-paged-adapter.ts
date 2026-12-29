import type { KanbanDataAdapter } from '@warlockcode/warui';

const columns = [
  { id: 'todo', title: 'Backlog' },
  { id: 'done', title: 'Done' },
];

/** An in-memory server with many cards in the first column, read in pages or by cursor. */
export function createPagedAdapter(count: number): KanbanDataAdapter {
  const rows = Array.from({ length: count }, (_, at) => ({
    id: `t${at + 1}`,
    title: `Ticket ${at + 1}`,
    columnId: 'todo',
  }));
  return {
    loadColumns: () => columns,
    loadItems: ({ columnId, page, pageSize, cursor, limit }) => {
      const all = rows.filter((card) => card.columnId === columnId);
      const size = pageSize ?? limit ?? all.length;
      const from = page ? (page - 1) * size : Number(cursor ?? 0);
      const next = from + size < all.length ? String(from + size) : null;
      return new Promise((resolve) =>
        setTimeout(
          () =>
            resolve({
              items: all.slice(from, from + size),
              nextCursor: next,
              totalCount: all.length,
            }),
          300,
        ),
      );
    },
  };
}
