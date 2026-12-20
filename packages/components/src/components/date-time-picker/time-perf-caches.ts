// ---- F05: formatter cache ----------------------------------------------------

export class TimeFormatterCache {
  created = 0;
  private readonly cache = new Map<string, Intl.DateTimeFormat>();
  get(
    locale: string,
    options: Intl.DateTimeFormatOptions = {},
  ): Intl.DateTimeFormat {
    const key = `${locale}|${JSON.stringify(options)}`;
    let f = this.cache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
      this.cache.set(key, f);
      this.created += 1;
    }
    return f;
  }
  /** Formats minutes after midnight. */
  label(
    minutes: number,
    locale: string,
    hourCycle?: 'h11' | 'h12' | 'h23' | 'h24',
  ): string {
    const f = this.get(locale, {
      hour: 'numeric',
      minute: '2-digit',
      ...(hourCycle ? { hourCycle } : {}),
    });
    return f.format(Date.UTC(2024, 0, 1, 0, minutes));
  }
}


// ---- F06 / F07: lazy popup and retention -------------------------------------

export type TimePopupRetention = 'keep' | 'destroy' | 'idle';

export interface TimePopupHostOptions {
  lazyPopup?: boolean;
  popupRetention?: TimePopupRetention;
  retentionIdleMs?: number;
  nodesPerPopup?: number;
  onPopupMount?: () => void;
  onPopupUnmount?: () => void;
}


export class TimePopupLifecycle {
  mounted = false;
  mountCount = 0;
  isOpen = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(private readonly o: TimePopupHostOptions = {}) {
    if (o.lazyPopup === false) this.mount();
  }
  get nodeCount(): number {
    return 12 + (this.mounted ? (this.o.nodesPerPopup ?? 240) : 0);
  }
  private mount(): void {
    if (this.mounted) return;
    this.mounted = true;
    this.mountCount += 1;
    this.o.onPopupMount?.();
  }
  private unmount(): void {
    if (!this.mounted) return;
    this.mounted = false;
    this.o.onPopupUnmount?.();
  }
  preload(): void {
    this.mount();
  }
  open(): void {
    if (this.timer) clearTimeout(this.timer);
    this.mount();
    this.isOpen = true;
  }
  close(): void {
    this.isOpen = false;
    const mode = this.o.popupRetention ?? 'keep';
    if (mode === 'destroy') this.unmount();
    else if (mode === 'idle')
      this.timer = setTimeout(
        () => this.unmount(),
        this.o.retentionIdleMs ?? 10_000,
      );
  }
}


// ---- F08 / F09: virtual lists -------------------------------------------------

export interface TimeVirtualInput {
  total: number;
  slotHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
}

export function timeVirtualWindow(i: TimeVirtualInput): {
  start: number;
  end: number;
  rendered: number;
  offset: number;
  height: number;
} {
  const overscan = i.overscan ?? 6;
  const first = Math.floor(i.scrollTop / i.slotHeight);
  const visible = Math.ceil(i.viewportHeight / i.slotHeight);
  const start = Math.max(0, first - overscan);
  const end = Math.min(i.total, first + visible + overscan);
  return {
    start,
    end,
    rendered: end - start,
    offset: start * i.slotHeight,
    height: i.total * i.slotHeight,
  };
}

export function shouldVirtualizeTimeSlots(
  total: number,
  mode: 'auto' | boolean = 'auto',
  threshold = 200,
): boolean {
  return mode === 'auto' ? total > threshold : mode;
}

export function timeScrollOffsetFor(
  index: number,
  alignment: 'center' | 'start' | 'nearest',
  i: Pick<
    TimeVirtualInput,
    'slotHeight' | 'viewportHeight' | 'scrollTop' | 'total'
  >,
): number {
  const top = index * i.slotHeight;
  const max = Math.max(0, i.total * i.slotHeight - i.viewportHeight);
  let target = top;
  if (alignment === 'center')
    target = top - (i.viewportHeight - i.slotHeight) / 2;
  else if (alignment === 'nearest') {
    if (top < i.scrollTop) target = top;
    else if (top + i.slotHeight > i.scrollTop + i.viewportHeight)
      target = top + i.slotHeight - i.viewportHeight;
    else target = i.scrollTop;
  }
  return Math.min(max, Math.max(0, target));
}
