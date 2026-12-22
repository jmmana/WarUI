/** Lazy part of `war-bar-chart`: extra keys, announcements, sonification, audit. */
import { computeContrast } from './bar-chart-access-contrast.js';

import {
  syncAccessState,
  getBackgroundColor,
  computeBarContrasts,
  getAccessAudit,
} from './bar-chart-access-audit.js';

import { handleAccessKey, focusExtremeBar } from './bar-chart-access-keys.js';
import { renderAccessOverlay } from './bar-chart-access-help.js';
import {
  handleBar,
  handleSonification,
  handleSonificationPause,
  handleSonificationStop,
} from './bar-chart-access-sonify.js';

export { computeContrast as contrast };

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

export class AccessController {
  buffer = '';
  bufferTimer?: ReturnType<typeof setTimeout>;
  announceTimer?: ReturnType<typeof setTimeout>;
  playTimer?: ReturnType<typeof setTimeout>;
  at = 0;
  data = '';
  warned = '';
  helpOpen = false;
  opener?: HTMLElement;
  playing = false;

  constructor(readonly host: AccessHost) {
    host.addEventListener('focusin', this.onFocus);
  }

  get options(): WarBarChartAccessibility {
    return this.host.accessibility ?? {};
  }

  readonly onFocus = (event: Event): void => {
    const node = event.composedPath()[0] as Element;
    const id = node.getAttribute?.('data-id');
    if (id && node.getAttribute('part')?.startsWith('bar'))
      this.sonify(id, 'focus');
  };

  sonify(id: string, source: 'focus' | 'playback'): void {
    return handleBar(this, id, source);
  }

  play(): void {
    return handleSonification(this);
  }

  pause(): void {
    return handleSonificationPause(this);
  }

  stop(): void {
    return handleSonificationStop(this);
  }

  key(event: KeyboardEvent, id: string): boolean {
    return handleAccessKey(this, event, id);
  }

  focusExtreme(high: boolean): boolean {
    return focusExtremeBar(this, high);
  }

  rendered(): void {
    return syncAccessState(this);
  }

  background(): string {
    return getBackgroundColor(this);
  }

  contrasts(): { color: string; ratio: number }[] {
    return computeBarContrasts(this);
  }

  audit(): WarBarChartAuditResult[] {
    return getAccessAudit(this);
  }

  overlay() {
    return renderAccessOverlay(this);
  }

  destroy(): void {
    this.stop();
    clearTimeout(this.bufferTimer);
    clearTimeout(this.announceTimer);
    this.host.removeEventListener('focusin', this.onFocus);
  }
}
