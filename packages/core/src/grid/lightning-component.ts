export interface GridLightningChange {
  readonly key: string;
  readonly status: string;
}

export interface GridLightningHost {
  addEventListener(
    type: string,
    fn: (e: { detail: GridLightningChange }) => void,
  ): void;
  removeEventListener(
    type: string,
    fn: (e: { detail: GridLightningChange }) => void,
  ): void;
  dispatch(type: string, detail: GridLightningChange): void;
}

/** Lightning-style component model: rows/columns properties, one `gridchange` event per edit, reconnect safe. */
export class GridLightningComponent {
  rows: { key: string; status: string }[] = [];
  sortKey: string | undefined;
  private active = false;
  private listener?: (e: { detail: GridLightningChange }) => void;
  listeners = 0;
  constructor(private readonly host: GridLightningHost) {}
  connectedCallback(): void {
    if (this.active) return;
    this.active = true;
    this.listener = () => undefined;
    this.host.addEventListener('gridchange', this.listener);
    this.listeners++;
  }
  disconnectedCallback(): void {
    if (!this.active || !this.listener) return;
    this.host.removeEventListener('gridchange', this.listener);
    this.listeners--;
    this.listener = undefined;
    this.active = false;
  }
  edit(key: string, status: string): void {
    const r = this.rows.find((x) => x.key === key);
    if (!r) return;
    r.status = status;
    this.host.dispatch('gridchange', { key, status });
  }
  sort(field: 'key' | 'status'): void {
    this.sortKey = field;
    this.rows = [...this.rows].sort((a, b) => a[field].localeCompare(b[field]));
  }
}
