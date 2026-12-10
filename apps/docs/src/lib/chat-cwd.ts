/** Shared fixtures of the ChatWithData-style examples: a recorded stream and DOM renderers. No network. */
import type { ChatEl } from './chat-example.js';

export type RecordedChunk = Record<string, unknown>;

/** A recorded turn: steps with a warning, a `data` result part, and a final replaced answer. */
export const recordedTurn: RecordedChunk[] = [
  { type: 'activity', id: 's1', label: 'Understand the question' },
  {
    type: 'activity',
    id: 's1',
    label: 'Understand the question',
    status: 'done',
  },
  { type: 'activity', id: 's2', label: 'Write the SQL' },
  {
    type: 'activity',
    id: 's2',
    label: 'Write the SQL',
    status: 'warning',
    detail: 'No date filter found, using the last 30 days',
  },
  { type: 'activity', id: 's3', label: 'Run the query' },
  {
    type: 'data',
    partType: 'result',
    id: 'r1',
    data: { rows: [], pending: true },
  },
  { type: 'activity', id: 's3', label: 'Run the query', status: 'done' },
  {
    type: 'data',
    partType: 'result',
    id: 'r1',
    data: {
      columns: ['Region', 'Orders'],
      rows: [
        ['North', 128],
        ['South', 97],
        ['West', 64],
      ],
    },
  },
  { type: 'text-delta', text: 'Draft: North leads' },
  {
    type: 'text',
    replace: true,
    text: 'North leads with **128 orders**, followed by South (97) and West (64).',
  },
  { type: 'finish' },
];

export async function* replay(chunks: RecordedChunk[], delay = 250) {
  for (const chunk of chunks) {
    await new Promise((r) => setTimeout(r, delay));
    yield chunk;
  }
}

type Doc = { ownerDocument: Document };

/** Builds a result card with DOM APIs only (textContent: nothing is parsed as HTML). */
export function resultCard(
  doc: Document,
  data: { columns?: string[]; rows?: (string | number)[][]; pending?: boolean },
): HTMLElement {
  const card = doc.createElement('section');
  card.setAttribute('aria-label', 'Query result');
  if (data.pending || !data.columns) {
    card.textContent = 'Running the query...';
    return card;
  }
  const table = doc.createElement('table');
  const head = table.createTHead().insertRow();
  for (const c of data.columns) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = c;
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of data.rows ?? []) {
    const tr = body.insertRow();
    for (const cell of row) tr.insertCell().textContent = String(cell);
  }
  card.append(table);
  return card;
}

export function renderersFor(target: Doc) {
  const doc = target.ownerDocument;
  return {
    partRenderers: {
      result: ({ part }: { part: { data?: unknown } }) =>
        resultCard(doc, (part.data ?? {}) as Parameters<typeof resultCard>[1]),
    },
  };
}

export async function play(chat: ChatEl, chunks = recordedTurn, delay = 250) {
  await chat.streamFrom(replay(chunks, delay));
}
