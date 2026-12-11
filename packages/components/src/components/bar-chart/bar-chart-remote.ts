/** Remote data source: parameters, debounce, cancellation and a custom fetcher. */
export interface WarBarChartRemote {
  url: string;
  params?: Record<string, string | number | boolean>;
  debounceMs?: number;
  transformResponse?: (body: unknown) => unknown[];
  fetch?: (url: string, init: { signal: AbortSignal }) => Promise<unknown>;
}

export interface RemoteHost {
  setData: (data: unknown[]) => void;
  emit: (name: string, detail: unknown) => void;
}

export function buildUrl(remote: WarBarChartRemote): string {
  const entries = Object.entries(remote.params ?? {});
  if (!entries.length) return remote.url;
  const query = new URLSearchParams(
    entries.map(([k, v]) => [k, String(v)]),
  ).toString();
  return remote.url + (remote.url.includes('?') ? '&' : '?') + query;
}

export class RemoteController {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private control: AbortController | undefined;
  private lastKey = '';
  constructor(private host: RemoteHost) {}

  /** Starts one request after the debounce; nothing happens without `remote`. */
  configure(remote: WarBarChartRemote | undefined): void {
    if (!remote) {
      this.abort();
      this.lastKey = '';
      return;
    }
    const url = buildUrl(remote);
    if (url === this.lastKey) return;
    this.lastKey = url;
    this.abort();
    this.timer = setTimeout(
      () => void this.run(remote, url),
      remote.debounceMs ?? 0,
    );
  }

  abort(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.control) {
      this.control.abort();
      this.control = undefined;
      this.host.emit('remote-abort', {});
    }
  }

  private async run(remote: WarBarChartRemote, url: string): Promise<void> {
    const control = (this.control = new AbortController());
    this.host.emit('remote-request', { url });
    try {
      const fetcher =
        remote.fetch ??
        (async (u: string, init: { signal: AbortSignal }): Promise<unknown> => {
          const response = await fetch(u, init);
          return (await response.json()) as unknown;
        });
      const body = await fetcher(url, { signal: control.signal });
      if (control.signal.aborted) return;
      const rows = remote.transformResponse
        ? remote.transformResponse(body)
        : body;
      this.control = undefined;
      this.host.setData(Array.isArray(rows) ? rows : []);
      this.host.emit('remote-load', {
        url,
        count: Array.isArray(rows) ? rows.length : 0,
      });
    } catch (error) {
      if (control.signal.aborted) return;
      this.control = undefined;
      this.host.emit('remote-error', { url, error: String(error) });
    }
  }
}
