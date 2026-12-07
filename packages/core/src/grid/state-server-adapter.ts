export type ConflictStrategy = 'server-wins' | 'client-wins' | 'prompt';
export interface StateConflict { readonly local: string; readonly remote: string; readonly remoteRevision: string }

export interface ServerAdapterOptions {
  /** The only URL this adapter ever talks to. */
  readonly endpoint: string;
  readonly fetcher?: typeof fetch;
  readonly headers?: Readonly<Record<string, string>>;
  /** JSON field carrying the revision in requests and responses. Default 'revision'. */
  readonly revisionField?: string;
  readonly conflictStrategy?: ConflictStrategy;
  readonly onStateConflict?: (conflict: StateConflict) => Promise<'local' | 'remote'> | 'local' | 'remote';
  /** When true, saves made while offline collapse into one pending save sent by flush() or on reconnect. */
  readonly offlineQueue?: boolean;
  readonly isOnline?: () => boolean;
}

export interface ServerAdapter {
  load(): Promise<string | null>;
  save(value: string): Promise<'saved' | 'queued' | 'server-wins'>;
  /** Sends the pending offline save, if any. */
  flush(): Promise<void>;
  getRevision(): string | undefined;
  hasPending(): boolean;
  /** Cancels in-flight requests, for example when the grid is destroyed. */
  abort(): void;
}

const asText = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');

export function createServerAdapter(options: ServerAdapterOptions): ServerAdapter {
  const doFetch = options.fetcher ?? ((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init));
  const field = options.revisionField ?? 'revision';
  const online = options.isOnline ?? (() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  let revision: string | undefined;
  let pending: string | undefined;
  let controller = new AbortController();
  const headers = { 'content-type': 'application/json', ...options.headers };

  const send = async (value: string, rev: string | undefined): Promise<Response> =>
    doFetch(options.endpoint, { method: 'PUT', headers, signal: controller.signal, body: JSON.stringify({ state: value, [field]: rev ?? null }) });

  async function save(value: string): Promise<'saved' | 'queued' | 'server-wins'> {
    if (options.offlineQueue && !online()) { pending = value; return 'queued'; }
    let res = await send(value, revision);
    if (res.status === 409) {
      const remote = (await res.json()) as { state: string } & Record<string, string>;
      const remoteRevision = String(remote[field]);
      const strategy = options.conflictStrategy ?? 'server-wins';
      const choice = strategy === 'prompt' ? await (options.onStateConflict?.({ local: value, remote: remote.state, remoteRevision }) ?? 'remote') : strategy === 'client-wins' ? 'local' : 'remote';
      if (options.onStateConflict && strategy !== 'prompt') void options.onStateConflict({ local: value, remote: remote.state, remoteRevision });
      if (choice === 'remote') { revision = remoteRevision; return 'server-wins'; }
      res = await send(value, remoteRevision);
    }
    if (!res.ok) throw new Error(`state save failed with status ${res.status}`);
    const body = (await res.json()) as Record<string, unknown>;
    if (body[field] !== undefined) revision = asText(body[field]);
    return 'saved';
  }

  return {
    async load() {
      const res = await doFetch(options.endpoint, { method: 'GET', headers, signal: controller.signal });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`state load failed with status ${res.status}`);
      const body = (await res.json()) as { state?: string } & Record<string, unknown>;
      if (body[field] !== undefined) revision = asText(body[field]);
      return body.state ?? null;
    },
    save,
    async flush() {
      if (pending === undefined) return;
      const value = pending;
      pending = undefined;
      await save(value);
    },
    getRevision: () => revision,
    hasPending: () => pending !== undefined,
    abort() { controller.abort(); controller = new AbortController(); },
  };
}
