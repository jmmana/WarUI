/** Rows that open and close with a movement. */
import type { TreeViewRow } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';

/** More rows than this change at once, without movement. */
const LIMIT = 100;

/** Animates only the rows under the node that opens or closes. */
export class Motion {
  /** Rows kept on screen while they close, by the node that closed. */
  readonly #closing = new Map<string, readonly TreeViewRow[]>();
  readonly #running = new Map<HTMLElement, Animation>();
  readonly #turns = new Map<string, number>();

  constructor(private readonly host: TreeViewHost) {}

  getRows(rows: readonly TreeViewRow[]): readonly TreeViewRow[] {
    if (!this.#closing.size) return rows;
    const shown = new Set(rows.map((row) => row.key));
    return rows.flatMap((row) => [
      row,
      ...(this.#closing.get(row.key) ?? []).filter(
        (kept) => !shown.has(kept.key),
      ),
    ]);
  }

  isClosing(key: string): boolean {
    return [...this.#closing.values()].some((rows) =>
      rows.some((row) => row.key === key),
    );
  }

  /** Keeps the rows that are about to leave, and takes the focus out of them. */
  prepareChange(key: string, open: boolean): void {
    if (open || !this.#getDuration()) return;
    const rows = this.#getBelow(key);
    if (!rows.length || rows.length > LIMIT) return;
    const focused = this.host.shadowRoot?.activeElement as HTMLElement | null;
    this.#closing.set(key, rows);
    if (rows.some((row) => row.key === focused?.dataset.key))
      this.host.focusKey(key);
  }

  /** Moves the rows once the change is drawn, then says it has ended. */
  async applyChange(key: string, open: boolean): Promise<void> {
    if (!this.host.animation) return;
    const turn = (this.#turns.get(key) ?? 0) + 1;
    this.#turns.set(key, turn);
    const rows = open ? undefined : this.#closing.get(key);
    if (open) this.#closing.delete(key);
    await this.host.updateComplete;
    if (this.#turns.get(key) !== turn) return;
    const below = rows ?? (open ? this.#getBelow(key) : []);
    const duration = below.length > LIMIT ? 0 : this.#getDuration();
    const moving = below.flatMap(
      (row) => this.#applyMove(row.key, open, duration) ?? [],
    );
    await Promise.allSettled(moving.map((animation) => animation.finished));
    if (this.#turns.get(key) !== turn) return;
    if (this.#closing.delete(key)) this.host.requestUpdate();
    this.host.emitEvent('expand-transition-end', { key, expanded: open });
  }

  #getBelow(key: string): TreeViewRow[] {
    const rows = this.host.visibleRows();
    const at = rows.findIndex((row) => row.key === key);
    if (at < 0) return [];
    const end = rows.findIndex(
      (row, i) => i > at && row.level <= rows[at]!.level,
    );
    return rows.slice(at + 1, end < 0 ? rows.length : end);
  }

  /** Milliseconds of the movement; 0 when there is none. */
  #getDuration(): number {
    const { animation, respectReducedMotion } = this.host;
    const view = this.host.ownerDocument.defaultView;
    if (!animation) return 0;
    if (
      respectReducedMotion !== false &&
      view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return 0;
    if (typeof animation === 'object' && animation.duration !== undefined)
      return animation.duration;
    const text = view
      ?.getComputedStyle(this.host)
      .getPropertyValue('--war-tree-expand-duration')
      .trim();
    if (!text) return 200;
    return parseFloat(text) * (text.endsWith('ms') ? 1 : 1000) || 0;
  }

  /** One row from where it is now to its place, or to nothing. */
  #applyMove(
    key: string,
    open: boolean,
    duration: number,
  ): Animation | undefined {
    const row = [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>('.row') ?? []),
    ].find((element) => element.dataset.key === key);
    if (!row) return;
    row.inert = !open;
    const running = this.#running.get(row);
    // A movement turned round starts from the height it has reached.
    const reached = running ? row.getBoundingClientRect().height : undefined;
    running?.cancel();
    if (!duration || !row.animate) return;
    const full = row.getBoundingClientRect().height;
    const getFrame = (height: number, opacity: number) => ({
      blockSize: `${height}px`,
      minBlockSize: `${height}px`,
      overflow: 'hidden',
      opacity,
    });
    const from = getFrame(reached ?? (open ? 0 : full), open ? 0 : 1);
    const to = getFrame(open ? full : 0, open ? 1 : 0);
    // Virtual rows keep their height: the window is computed from it.
    const isVirtual = this.host.virtual || this.host.visibleRows().length > 500;
    const offset = { translate: '0 -0.5rem', opacity: 0 };
    const rest = { translate: '0 0', opacity: 1 };
    const { animation } = this.host;
    const animated = row.animate(
      isVirtual ? (open ? [offset, rest] : [rest, offset]) : [from, to],
      {
        duration,
        easing:
          (typeof animation === 'object' && animation.easing) || 'ease-out',
        fill: open ? 'none' : 'forwards',
      },
    );
    this.#running.set(row, animated);
    return animated;
  }
}
