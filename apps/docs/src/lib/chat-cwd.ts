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
  {
    type: 'data',
    partType: 'sql',
    id: 'q1',
    data: {
      sql: 'SELECT region, COUNT(*) AS orders FROM sales WHERE region IN (:allowed) GROUP BY region ORDER BY orders DESC LIMIT 100',
      formatted:
        'SELECT region, COUNT(*) AS orders\nFROM sales\nWHERE region IN (:allowed)\nGROUP BY region\nORDER BY orders DESC\nLIMIT 100',
      chips: ['SQL', 'sales', 'role filter', 'read-only'],
    },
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

/** The first turn: the server needs a period before it can write the query. */
export const clarificationTurn: RecordedChunk[] = [
  { type: 'activity', id: 'c1', label: 'Understand the question' },
  {
    type: 'activity',
    id: 'c1',
    label: 'Understand the question',
    status: 'done',
  },
  {
    type: 'data',
    partType: 'clarification',
    id: 'ask',
    data: {
      question: 'Which period do you mean?',
      options: ['Today', 'This week', 'This month'],
    },
  },
  { type: 'finish' },
];

/** A guard rejection: an expected outcome, with the host message and Retry. */
export const rejectedTurn: RecordedChunk[] = [
  { type: 'activity', id: 'g1', label: 'Check the query' },
  {
    type: 'activity',
    id: 'g1',
    label: 'Check the query',
    status: 'error',
    detail: 'write_operation: DELETE FROM sales; <b>not markup</b>',
  },
  {
    type: 'error',
    code: 'write_operation',
    message: 'Only read queries are allowed. Ask for data, not for changes.',
    recoverable: true,
  },
];

export async function* replay(chunks: RecordedChunk[], delay = 250) {
  for (const chunk of chunks) {
    await new Promise((r) => setTimeout(r, delay));
    yield chunk;
  }
}

type Doc = { ownerDocument: Document };

const border = '1px solid var(--war-color-border, currentColor)';

/** Builds a result card with DOM APIs only (textContent: nothing is parsed as HTML). */
export function resultCard(
  doc: Document,
  data: { columns?: string[]; rows?: (string | number)[][]; pending?: boolean },
): HTMLElement {
  const card = doc.createElement('section');
  card.setAttribute('aria-label', 'Query result');
  card.style.cssText = `border:${border};border-radius:var(--war-radius-md,0.5rem);padding:var(--war-space-sm,0.5rem);margin-block:var(--war-space-xs,0.25rem);overflow-x:auto`;
  if (data.pending || !data.columns) {
    card.textContent = 'Running the query...';
    return card;
  }
  const table = doc.createElement('table');
  table.style.cssText = 'inline-size:100%;border-collapse:collapse';
  const cellStyle = `text-align:start;padding:var(--war-space-xs,0.25rem) var(--war-space-sm,0.5rem);border-block-end:${border}`;
  const head = table.createTHead().insertRow();
  for (const c of data.columns) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.style.cssText = cellStyle;
    th.textContent = c;
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of data.rows ?? []) {
    const tr = body.insertRow();
    for (const cell of row) {
      const td = tr.insertCell();
      td.style.cssText = cellStyle;
      td.textContent = String(cell);
    }
  }
  card.append(table);
  return card;
}

export interface SqlData {
  sql: string;
  formatted?: string;
  chips: string[];
}

/** SQL in a standalone code block: chips in the header slot, open only while the turn streams. */
export function sqlBlock(doc: Document, data: SqlData, streaming: boolean) {
  const block = doc.createElement('war-chat-code-block');
  block.code = data.sql;
  block.value = data.formatted;
  block.language = 'sql';
  block.collapsible = true;
  block.open = streaming;
  const header = doc.createElement('span');
  header.slot = 'header';
  header.style.cssText =
    'display:flex;flex-wrap:wrap;gap:var(--war-space-xs,0.25rem)';
  for (const text of data.chips) {
    const chip = doc.createElement('span');
    chip.style.cssText = `border:${border};border-radius:var(--war-radius-full,999px);padding-inline:var(--war-space-sm,0.5rem)`;
    chip.textContent = text;
    header.append(chip);
  }
  block.append(header);
  block.addEventListener('war-chat-code-toggle', (event) => {
    block.open = (event as CustomEvent<{ open: boolean }>).detail.open;
  });
  return block;
}

/** A clarification question as quick replies; it takes focus because the reader asked for this turn. */
export function clarification(
  doc: Document,
  data: { question: string; options: string[] },
) {
  const replies = doc.createElement('war-chat-quick-replies');
  replies.question = data.question;
  replies.options = data.options;
  replies.focusOnShow = true;
  return replies;
}

/**
 * `partRenderers` for the recorded turns. Nodes are kept per data object, so a later
 * chunk does not rebuild them and lose the chosen option, the focus or the toggle.
 */
export function renderersFor(target: Doc) {
  const doc = target.ownerDocument;
  const nodes = new WeakMap<object, HTMLElement>();
  type Info = { part: { data?: unknown }; streaming?: boolean };
  const keep =
    <T>(build: (data: T, streaming: boolean) => HTMLElement) =>
    ({ part, streaming }: Info) => {
      const data = (part.data ?? {}) as T & object;
      let node = nodes.get(data);
      if (!node) nodes.set(data, (node = build(data, !!streaming)));
      else if (!streaming && node.localName === 'war-chat-code-block')
        (node as HTMLElement & { open: boolean }).open = false;
      return node;
    };
  return {
    partRenderers: {
      result: keep<Parameters<typeof resultCard>[1]>((data) =>
        resultCard(doc, data),
      ),
      sql: keep<SqlData>((data, streaming) => sqlBlock(doc, data, streaming)),
      clarification: keep<Parameters<typeof clarification>[1]>((data) =>
        clarification(doc, data),
      ),
    },
  };
}

export async function play(chat: ChatEl, chunks = recordedTurn, delay = 250) {
  await chat.streamFrom(replay(chunks, delay));
}

/** A chat inside the shadow root of another custom element, as an embeddable widget has it. */
export function nestedChat(target: HTMLElement): HTMLElement {
  const doc = target.ownerDocument;
  const view = doc.defaultView!;
  if (!view.customElements.get('demo-chat-widget'))
    view.customElements.define(
      'demo-chat-widget',
      class extends view.HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: 'open' });
        }
      },
    );
  const widget = doc.createElement('demo-chat-widget');
  const root = widget.shadowRoot!;
  const chat = doc.createElement('war-chat');
  chat.style.blockSize = '20rem';
  const composer = doc.createElement('war-chat-composer');
  composer.slot = 'composer';
  const shortcuts = doc.createElement('war-chat-shortcuts');
  const replies = clarification(doc, {
    question: 'Which period do you mean?',
    options: ['Today', 'This week', 'This month'],
  });
  replies.focusOnShow = false;
  shortcuts.addEventListener('war-chat-shortcut', (event) => {
    const { action } = (event as CustomEvent<{ action: string }>).detail;
    if (action === 'stop') chat.stop();
  });
  composer.addEventListener('war-chat-send', () => {
    void chat.streamFrom(replay(recordedTurn, 1000));
  });
  chat.append(composer);
  root.append(chat, replies, shortcuts);
  target.append(widget);
  return widget;
}
