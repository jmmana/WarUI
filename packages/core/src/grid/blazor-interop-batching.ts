export interface GridInteropTx {
  readonly seq: number;
  readonly adds: readonly Record<string, unknown>[];
  readonly updates: readonly {
    key: string;
    changes: Record<string, unknown>;
  }[];
  readonly removes: readonly string[];
}

export interface GridInteropStats {
  messages: number;
  bytes: number;
  transactions: number;
}

/** Only changed fields are sent for an update. */
export function gridDiffFields(
  before: Readonly<Record<string, unknown>>,
  after: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(after))
    if (!Object.is(before[k], after[k])) out[k] = after[k];
  return out;
}

/** Batches transactions into at most one message per frame; messages are split under the maximum size; order is preserved. */
export class GridInteropBatcher {
  private queue: GridInteropTx[] = [];
  private seq = 0;
  readonly stats: GridInteropStats = { messages: 0, bytes: 0, transactions: 0 };
  readonly sent: string[][] = [];

  constructor(private readonly maxMessageBytes = 32_768) {}

  applyTransactionAsync(
    adds: GridInteropTx['adds'],
    updates: GridInteropTx['updates'],
    removes: GridInteropTx['removes'],
  ): void {
    this.queue.push({ seq: ++this.seq, adds, updates, removes });
    this.stats.transactions += 1;
  }

  /** Called once per animation frame. */
  flushFrame(): string[] {
    if (this.queue.length === 0) return [];
    const messages: string[] = [];
    let current: GridInteropTx[] = [];
    for (const tx of this.queue) {
      const trial = JSON.stringify([...current, tx]);
      if (trial.length > this.maxMessageBytes && current.length > 0) {
        messages.push(JSON.stringify(current));
        current = [];
      }
      current.push(tx);
    }
    if (current.length) messages.push(JSON.stringify(current));
    this.queue = [];
    this.stats.messages += messages.length;
    this.stats.bytes += messages.reduce((s, m) => s + m.length, 0);
    this.sent.push(messages);
    return messages;
  }
}
