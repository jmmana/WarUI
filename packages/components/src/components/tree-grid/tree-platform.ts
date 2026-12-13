/**
 * Platform layer of war-tree-grid (A14): the lifecycle events every adapter
 * relies on ('ready', 'destroy'), stable test ids, deterministic rendering,
 * and the debug overlay. It only reads public options and the rendered DOM.
 */
import type { PropertyDeclarations } from 'lit';
import { treeApplyFeatureGate } from './tree-features.js';
import type { TreeDevtools } from './tree-devtools.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface TreePlatformProps {
  testIds?: boolean;
  testIdPrefix?: string;
  deterministic?: boolean;
  disableAnimations?: boolean;
  now?: number | (() => number);
  /** Loads the debug overlay on demand (Ctrl+Alt+D toggles it). */
  devtools?: boolean;
}

/** Escapes an id for a test id: anything outside [A-Za-z0-9_.-] becomes ~hex. */
export const treeTestIdEscape = (value: string): string =>
  value.replace(
    /[^A-Za-z0-9_.-]/g,
    (c) => `~${c.codePointAt(0)!.toString(16)}~`,
  );

export interface TreeTestIds {
  row(id: string): string;
  cell(id: string, column: string): string;
  toggle(id: string): string;
  /** A CSS selector for one of the ids above. */
  selector(testId: string): string;
}

/** The fixed clock of deterministic mode: 2024-01-01T00:00:00Z. */
export const DETERMINISTIC_NOW = Date.UTC(2024, 0, 1);

const STAMPED = 'data-war-stamped';

export class TreePlatform {
  static properties: PropertyDeclarations = {
    testIds: { attribute: 'test-ids', type: Boolean },
    testIdPrefix: { attribute: 'test-id-prefix' },
    deterministic: { attribute: 'deterministic', type: Boolean, reflect: true },
    disableAnimations: { attribute: 'disable-animations', type: Boolean },
    now: { attribute: false },
    devtools: { attribute: false },
  };

  private readyEmitted = false;
  /** The overlay handle once devtools are on. */
  devtoolsHandle: TreeDevtools | undefined;
  private devtoolsLoading = false;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): TreePlatformProps {
    return this.grid;
  }

  /** Test id builders; they depend only on node id and column id. */
  get testId(): TreeTestIds {
    const prefix = this.g.testIdPrefix ? `${this.g.testIdPrefix}-` : '';
    const e = treeTestIdEscape;
    return {
      row: (id) => `${prefix}row-${e(id)}`,
      cell: (id, column) => `${prefix}cell-${e(id)}-${e(column)}`,
      toggle: (id) => `${prefix}toggle-${e(id)}`,
      selector: (testId) => `[data-testid="${testId.replace(/"/g, '\\"')}"]`,
    };
  }

  private stamp(): void {
    const root = this.grid.shadowRoot;
    if (!root) return;
    const on = !!this.g.testIds;
    if (!on) {
      for (const n of root.querySelectorAll(`[${STAMPED}]`)) {
        n.removeAttribute('data-testid');
        n.removeAttribute(STAMPED);
      }
      return;
    }
    const ids = this.testId;
    const set = (n: Element, value: string) => {
      if (n.getAttribute('data-testid') !== value)
        n.setAttribute('data-testid', value);
      n.setAttribute(STAMPED, '');
    };
    for (const row of root.querySelectorAll<HTMLElement>('.row[data-key]')) {
      const id = row.dataset['key']!;
      set(row, ids.row(id));
      for (const cell of row.querySelectorAll<HTMLElement>('[data-field]'))
        set(cell, ids.cell(id, cell.dataset['field']!));
      const toggle = row.querySelector('[data-toggle]');
      if (toggle) set(toggle, ids.toggle(id));
    }
  }

  /** Called before every update: ignores options of unregistered features. */
  gate(): void {
    treeApplyFeatureGate(this.grid);
    // deterministic mode freezes motion; the stylesheet keys on the attribute
    this.grid.toggleAttribute(
      'data-war-deterministic',
      !!this.g.deterministic || !!this.g.disableAnimations,
    );
  }

  /** Called after every render. */
  afterUpdate(): void {
    this.stamp();
    this.syncDevtools();
    if (!this.readyEmitted) {
      this.readyEmitted = true;
      this.grid.announceLifecycle('ready', {
        rows: this.grid.getRows().length,
      });
    }
  }

  private syncDevtools(): void {
    if (this.g.devtools && !this.devtoolsHandle && !this.devtoolsLoading) {
      this.devtoolsLoading = true;
      void import('./tree-devtools.js').then(({ enableDevtools }) => {
        this.devtoolsLoading = false;
        if (this.g.devtools && this.grid.isConnected && !this.devtoolsHandle)
          this.devtoolsHandle = enableDevtools(this.grid);
      });
    } else if (!this.g.devtools && this.devtoolsHandle) {
      this.devtoolsHandle.destroy();
      this.devtoolsHandle = undefined;
    }
  }

  /** Called when the element leaves the document. */
  dispose(): void {
    this.devtoolsHandle?.destroy();
    this.devtoolsHandle = undefined;
    if (!this.readyEmitted) return;
    this.readyEmitted = false;
    this.grid.announceLifecycle('destroy', {});
  }

  /** The clock of the grid: options.now when set, otherwise the real time. */
  get currentTime(): number {
    const n = this.g.now;
    if (typeof n === 'function') return n();
    if (n !== undefined) return n;
    return this.g.deterministic ? DETERMINISTIC_NOW : Date.now();
  }

  /** 'in 3 days' / '2 hours ago' relative to the grid clock, so snapshots do not drift. */
  relativeTime(value: Date | number, locale?: string): string {
    const diff =
      (typeof value === 'number' ? value : value.getTime()) - this.currentTime;
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
      ['year', 31536e6],
      ['month', 2592e6],
      ['day', 864e5],
      ['hour', 36e5],
      ['minute', 6e4],
      ['second', 1e3],
    ];
    const [unit, ms] = units.find(([, m]) => Math.abs(diff) >= m) ?? units[5]!;
    return new Intl.RelativeTimeFormat(locale ?? this.grid.locale ?? 'en', {
      numeric: 'auto',
    }).format(Math.round(diff / ms), unit);
  }
}
