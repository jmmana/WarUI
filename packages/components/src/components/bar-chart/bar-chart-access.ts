/** Lazy part of `war-bar-chart`: extra keys, announcements, sonification, audit. */
import { html, nothing } from 'lit';

export interface WarBarChartSonifyPoint {
  value: number | null;
  /** Position of the value between the smallest and largest, 0 to 1. */
  normalized: number;
  seriesIndex: number;
  categoryIndex: number;
  source: 'focus' | 'playback';
}

export interface WarBarChartAccessibility {
  /** ARIA graphics roles instead of the default group and image roles. */
  roleStructure?: 'default' | 'graphics';
  /** Bars PageUp and PageDown skip. Default 10. */
  pageSize?: number;
  /** Letters jump to the next category that starts with them. */
  typeAhead?: boolean | { timeoutMs?: number };
  /** `?` opens the list of keys. */
  help?: boolean;
  announceUpdates?: boolean | { debounceMs?: number };
  /** Same as `announceUpdates`; the name used by the animation docs. */
  announceChanges?: boolean;
  /** Milliseconds a burst of changes waits before one announcement. Default 500. */
  announceDebounce?: number;
  /** Same as `announcementFormatter`. */
  announceFormatter?: (change: {
    categories: number;
    series: number;
  }) => string;
  announcementFormatter?: (change: {
    categories: number;
    series: number;
  }) => string;
  sonification?: {
    onSonify: (point: WarBarChartSonifyPoint) => void;
    /** Milliseconds per bar in playback. Default 250. */
    step?: number;
  };
  /** Contrast of series colors against the background, 3:1. */
  contrastCheck?: boolean;
}

export interface WarBarChartAuditResult {
  criterion: string;
  title: string;
  status: 'pass' | 'fail' | 'manual';
  detail: string;
}

export interface AccessBar {
  id: string;
  category: string;
  series: string;
  value: number;
  categoryIndex: number;
  seriesIndex: number;
}

export interface AccessHost extends HTMLElement {
  accessibility: WarBarChartAccessibility | undefined;
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly updateComplete: Promise<unknown>;
  label: string;
  tooltipMode: string;
  noAnimation: boolean;
  showDataTable: boolean;
  tableToggle: boolean;
  selectionMode: string;
  barList(): AccessBar[];
  focusBar(category: string, series?: string): boolean;
  select(keys: string): void;
  say(text: string): void;
  requestUpdate(): void;
  emit(name: string, detail: unknown): boolean;
}

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG contrast of two computed `rgb(...)` colors; undefined if unreadable. */
export function contrast(a: string, b: string): number | undefined {
  const light = (color: string) => {
    const hex = /^\s*#([\da-f]{6})$/i.exec(color)?.[1];
    const parts = hex
      ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
      : color.startsWith('rgb')
        ? color.match(/[\d.]+/g)?.map(Number)
        : undefined;
    if (!parts || parts.length < 3) return NaN;
    if (parts[3] === 0) return NaN;
    return (
      0.2126 * channel(parts[0]!) +
      0.7152 * channel(parts[1]!) +
      0.0722 * channel(parts[2]!)
    );
  };
  const [x, y] = [light(a), light(b)];
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  return Number.isNaN(ratio) ? undefined : ratio;
}

export class AccessController {
  private buffer = '';
  private bufferTimer?: ReturnType<typeof setTimeout>;
  private announceTimer?: ReturnType<typeof setTimeout>;
  private playTimer?: ReturnType<typeof setTimeout>;
  private at = 0;
  private data = '';
  private warned = '';
  private helpOpen = false;
  private opener?: HTMLElement;
  playing = false;

  constructor(private host: AccessHost) {
    host.addEventListener('focusin', this.onFocus);
  }

  private get options(): WarBarChartAccessibility {
    return this.host.accessibility ?? {};
  }

  private readonly onFocus = (event: Event): void => {
    const node = event.composedPath()[0] as Element;
    const id = node.getAttribute?.('data-id');
    if (id && node.getAttribute('part')?.startsWith('bar'))
      this.sonify(id, 'focus');
  };

  private sonify(id: string, source: 'focus' | 'playback'): void {
    const sound = this.options.sonification;
    if (!sound) return;
    const bars = this.host.barList();
    const bar = bars.find((b) => b.id === id);
    if (!bar) return;
    const values = bars.map((b) => b.value);
    const low = Math.min(...values);
    const range = Math.max(...values) - low;
    const point: WarBarChartSonifyPoint = {
      value: bar.value,
      normalized: range ? (bar.value - low) / range : 1,
      seriesIndex: bar.seriesIndex,
      categoryIndex: bar.categoryIndex,
      source,
    };
    sound.onSonify(point);
    this.host.emit('sonify', point);
  }

  /** Plays every bar in order, moving the focus ring with the sound. */
  play(): void {
    if (this.playing) return;
    this.playing = true;
    const next = () => {
      const bars = this.host.barList();
      const bar = bars[this.at];
      if (!bar) return this.stop();
      this.host.focusBar(bar.category, bar.series);
      this.sonify(bar.id, 'playback');
      this.host.emit('playback-progress', {
        index: this.at,
        total: bars.length,
      });
      this.at += 1;
      this.playTimer = setTimeout(next, this.options.sonification?.step ?? 250);
    };
    next();
  }

  pause(): void {
    this.playing = false;
    clearTimeout(this.playTimer);
  }

  stop(): void {
    this.pause();
    this.at = 0;
  }

  /** Returns true when the key was used. */
  key(event: KeyboardEvent, id: string): boolean {
    const bars = this.host.barList();
    const bar = bars.find((b) => b.id === id);
    if (!bar) return false;
    const go = (target: AccessBar | undefined) => {
      if (!target) return false;
      this.host.focusBar(target.category, target.series);
      return true;
    };
    const row = bars.filter((b) => b.seriesIndex === bar.seriesIndex);
    const at = row.indexOf(bar);
    const page = this.options.pageSize ?? 10;
    if (event.key === 'PageDown')
      return go(row[Math.min(row.length - 1, at + page)]);
    if (event.key === 'PageUp') return go(row[Math.max(0, at - page)]);
    if (event.key === 'Home' || event.key === 'End') {
      const end = event.key === 'End';
      if (!event.ctrlKey) return go(end ? row.at(-1) : row[0]);
      const sorted = [...bars].sort(
        (a, b) =>
          a.seriesIndex - b.seriesIndex || a.categoryIndex - b.categoryIndex,
      );
      return go(end ? sorted.at(-1) : sorted[0]);
    }
    if (event.key === '>' || event.key === '<')
      return go(this.extreme(row, event.key === '>'));
    if (event.key === '?' && this.options.help) {
      this.openHelp();
      return true;
    }
    if (
      event.shiftKey &&
      event.key.startsWith('Arrow') &&
      this.host.selectionMode === 'multiple'
    ) {
      const step =
        event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const target = row[at + step];
      if (!target) return true;
      this.host.select(`${bar.category}|${bar.series}`);
      this.host.select(`${target.category}|${target.series}`);
      return go(target);
    }
    const { typeAhead } = this.options;
    if (
      typeAhead &&
      /^[\p{L}\p{N}]$/u.test(event.key) &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      clearTimeout(this.bufferTimer);
      this.buffer += event.key.toLowerCase();
      this.bufferTimer = setTimeout(
        () => (this.buffer = ''),
        (typeAhead === true ? undefined : typeAhead.timeoutMs) ?? 600,
      );
      const order = [...row.slice(at + 1), ...row.slice(0, at + 1)];
      const match = (b: AccessBar) =>
        b.category.toLowerCase().startsWith(this.buffer);
      go(this.buffer.length > 1 && match(bar) ? bar : order.find(match));
      return true;
    }
    return false;
  }

  private extreme(bars: AccessBar[], high: boolean): AccessBar | undefined {
    return [...bars].sort((a, b) =>
      high ? b.value - a.value : a.value - b.value,
    )[0];
  }

  focusExtreme(high: boolean): boolean {
    const bar = this.extreme(this.host.barList(), high);
    return bar ? this.host.focusBar(bar.category, bar.series) : false;
  }

  /** Announces data changes and checks contrast. Called after renders. */
  rendered(): void {
    const { contrastCheck } = this.options;
    const announceUpdates =
      this.options.announceUpdates ??
      (this.options.announceChanges
        ? { debounceMs: this.options.announceDebounce }
        : undefined);
    const announcementFormatter =
      this.options.announcementFormatter ?? this.options.announceFormatter;
    const bars = this.host.barList();
    const data = JSON.stringify(
      bars.map((b) => [b.category, b.series, b.value]),
    );
    if (this.data && data !== this.data && announceUpdates) {
      clearTimeout(this.announceTimer);
      this.announceTimer = setTimeout(
        () => {
          const now = this.host.barList();
          const change = {
            categories: new Set(now.map((b) => b.category)).size,
            series: new Set(now.map((b) => b.series)).size,
          };
          const text =
            announcementFormatter?.(change) ??
            `${this.host.label} updated: ${change.categories} categories, ${change.series} series`;
          this.host.say(text);
          this.host.emit('announce', { text });
        },
        (announceUpdates === true
          ? this.options.announceDebounce
          : (announceUpdates.debounceMs ?? this.options.announceDebounce)) ??
          500,
      );
    }
    this.data = data;
    if (contrastCheck) {
      const failing = this.contrasts().filter((c) => c.ratio < 3);
      const key = JSON.stringify(failing);
      if (failing.length && key !== this.warned)
        this.host.emit('contrast-warning', { failing });
      this.warned = key;
    }
  }

  private background(): string {
    let node: Element | null = this.host;
    while (node) {
      const color = getComputedStyle(node).backgroundColor;
      if (color && !/(, 0\)|transparent)/.test(color)) return color;
      node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host;
    }
    // An unpainted page is white.
    return getComputedStyle(this.host).getPropertyValue('--war-color-surface');
  }

  /** Contrast of each distinct bar color against the background. */
  contrasts(): { color: string; ratio: number }[] {
    const background = this.background();
    const colors = new Set(
      [...this.host.renderRoot.querySelectorAll('.bar')].map(
        (bar) => getComputedStyle(bar).fill,
      ),
    );
    return [...colors].flatMap((color) => {
      const ratio = contrast(color, background);
      return ratio === undefined
        ? []
        : [{ color, ratio: Math.round(ratio * 100) / 100 }];
    });
  }

  /** What can be checked from the page; the rest is marked `manual`. */
  audit(): WarBarChartAuditResult[] {
    const root = this.host.renderRoot;
    const bars = [...root.querySelectorAll('.bar')];
    const result = (
      criterion: string,
      title: string,
      ok: boolean | undefined,
      detail: string,
    ): WarBarChartAuditResult => ({
      criterion,
      title,
      status: ok === undefined ? 'manual' : ok ? 'pass' : 'fail',
      detail: ok === false ? detail : '',
    });
    const ratios = this.contrasts();
    const results = [
      result(
        '1.1.1',
        'Text alternative',
        Boolean(this.host.label) &&
          bars.every((b) => b.getAttribute('aria-label')),
        'Set `label` and keep bar labels.',
      ),
      result(
        '1.3.1',
        'Data table alternative',
        this.host.showDataTable || this.host.tableToggle,
        'Set `showDataTable` or `tableToggle`.',
      ),
      result(
        '1.4.11',
        'Non-text contrast 3:1',
        ratios.length ? ratios.every((c) => c.ratio >= 3) : undefined,
        'Use darker or lighter series colors.',
      ),
      result(
        '1.4.13',
        'Content on hover or focus',
        undefined,
        'Check that the tooltip can be dismissed and hovered.',
      ),
      result(
        '2.1.1',
        'Keyboard access',
        bars.some((b) => b.getAttribute('tabindex') === '0'),
        'No bar can be reached with Tab.',
      ),
      result(
        '2.4.11',
        'Focus not obscured',
        undefined,
        'Check sticky page headers by hand.',
      ),
    ];
    this.host.emit('audit-result', { results });
    return results;
  }

  openHelp(): void {
    this.opener = (this.host.renderRoot as ShadowRoot).activeElement as
      HTMLElement | undefined;
    this.helpOpen = true;
    this.host.requestUpdate();
    this.host.emit('keyboard-help-open', {});
    void this.host.updateComplete.then(() =>
      this.host.renderRoot
        .querySelector<HTMLElement>('.key-help button')
        ?.focus(),
    );
  }

  private closeHelp(): void {
    this.helpOpen = false;
    this.host.requestUpdate();
    this.opener?.focus();
  }

  overlay() {
    if (!this.helpOpen) return nothing;
    const keys = [
      ['Arrows', 'Move between bars and series'],
      ['Shift + Arrows', 'Extend the selection'],
      ['Home / End', 'First or last bar of the series'],
      ['Ctrl + Home / End', 'First or last bar of the chart'],
      ['Page Up / Down', `Skip ${this.options.pageSize ?? 10} bars`],
      ['> / <', 'Largest or smallest value'],
      ['Enter / Space', 'Activate the bar'],
      ['Escape', 'Close the tooltip or go up a level'],
    ];
    return html`<div
      class="war-menu key-help"
      role="dialog"
      aria-label="Keyboard shortcuts"
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        this.closeHelp();
      }}
    >
      <table>
        ${keys.map(
          ([key, text]) =>
            html`<tr>
              <th><kbd>${key}</kbd></th>
              <td>${text}</td>
            </tr>`,
        )}
      </table>
      <button type="button" @click=${() => this.closeHelp()}>Close</button>
    </div>`;
  }

  destroy(): void {
    this.stop();
    clearTimeout(this.bufferTimer);
    clearTimeout(this.announceTimer);
    this.host.removeEventListener('focusin', this.onFocus);
  }
}
