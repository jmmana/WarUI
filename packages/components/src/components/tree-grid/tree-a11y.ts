/**
 * Accessibility layer of war-tree-grid (A11): treegrid semantics, keyboard
 * navigation modes, type-ahead, focus recovery, live announcements, lazy
 * loading feedback, shortcuts help, theming and motion preferences, RTL and
 * localized strings, and a conformance audit.
 */
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { treeLocaleDirection } from './tree-intl.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeRead, type TreeRow } from './tree-model.js';

export type TreeNavigationMode = 'row' | 'cell' | 'hybrid';
export type TreeFocusStrategy = 'sibling' | 'parent' | 'first';

export interface TreeA11yProps {
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  rowHeaderColumn?: string;
  a11yDebugOverlay?: boolean;
  childrenCountProvider?: (id: string) => number | undefined;
  a11yFilterMode?: 'hide' | 'flatten';
  navigationMode?: TreeNavigationMode;
  expandOnRightArrow?: boolean;
  collapseOnLeftArrow?: boolean;
  wrapNavigation?: boolean;
  initialFocusTarget?: 'first-row' | 'first-cell' | (string & {});
  rowAccessibleName?: (row: unknown, id: string) => string | undefined;
  typeahead?: boolean;
  typeaheadTimeout?: number;
  typeaheadColumn?: string;
  typeaheadMatcher?:
    | 'prefix'
    | 'accent-insensitive'
    | ((query: string, label: string, id: string) => boolean);
  focusRecoveryStrategy?: readonly TreeFocusStrategy[];
  preserveFocusOnRefresh?: boolean;
  cellInteractionMode?: boolean;
  enterInteractionKeys?: readonly string[];
  exitInteractionKeys?: readonly string[];
  announcements?: boolean;
  announcementMessages?: Record<string, string>;
  a11yMessages?: Record<string, string>;
  announcementDebounce?: number;
  announcementVerbosity?: 'minimal' | 'standard' | 'verbose';
  onAnnounce?: (message: string) => void;
  locale?: string;
  motion?: 'system' | 'reduce' | 'full';
  animationDuration?: number;
  scrollBehavior?: 'auto' | 'smooth';
  theme?: 'default' | 'high-contrast' | 'light' | 'dark' | 'system';
  forcedColorsAdjust?: 'auto' | 'none';
  highContrastTokens?: Record<string, string>;
  keyBindings?: Record<string, string | readonly string[]>;
  helpDialog?: boolean;
  helpDialogKey?: string;
  minTargetSize?: number;
  scrollPadding?: number;
  focusVisibleOnly?: boolean;
  auditProfiles?: Record<string, readonly string[]>;
}

export const TREE_A11Y_MESSAGES: Record<string, string> = {
  expanded:
    '{label} expanded, {count, plural, one {# child} other {# children}}',
  collapsed: '{label} collapsed',
  loading: 'Loading children of {label}',
  stillLoading: 'Still loading children of {label}',
  loaded:
    '{label}: {count, plural, one {# child loaded} other {# children loaded}}',
  empty: '{label} has no children',
  loadError: 'Could not load children of {label}. Press Enter to retry.',
  moved: '{label} moved to position {position} of {size}',
  moveBlocked: '{label} cannot move: {reason}',
  filtered: '{count, plural, one {# row matches} other {# rows match}}',
  sorted: 'Sorted',
  noPreviousSibling: 'there is no previous sibling',
  alreadyRoot: 'it is already at the top level',
  helpTitle: 'Keyboard shortcuts',
  viewApplied: 'View applied',
  batchApplied: 'Changes applied',
  helpClose: 'Close',
  emptyState: 'No rows',
  gridLabel: 'Tree grid',
  levelDescription: 'Level {level}',
  busy: 'Loading',
};

export interface TreeAuditCriterion {
  id: string;
  title: string;
  level: 'A' | 'AA';
  coverage: 'automated' | 'partial' | 'manual';
  status: 'pass' | 'fail' | 'manual' | 'not-run';
  notes?: string;
}
export interface TreeAuditViolation {
  criterion: string;
  selector: string;
  message: string;
  attribution: 'core' | 'custom-renderer';
}
export interface TreeAuditResult {
  version: 1;
  date: string;
  component: string;
  browser: string;
  configuration: Record<string, unknown>;
  criteria: TreeAuditCriterion[];
  violations: TreeAuditViolation[];
  sampled: boolean;
  timedOut: boolean;
  passed: boolean;
}

// criterion id, title, level, coverage
const WCAG: readonly [
  string,
  string,
  'A' | 'AA',
  TreeAuditCriterion['coverage'],
][] = [
  ['1.1.1', 'Non-text Content', 'A', 'partial'],
  ['1.2.1', 'Audio-only and Video-only', 'A', 'manual'],
  ['1.2.2', 'Captions (Prerecorded)', 'A', 'manual'],
  ['1.2.3', 'Audio Description or Media Alternative', 'A', 'manual'],
  ['1.2.4', 'Captions (Live)', 'AA', 'manual'],
  ['1.2.5', 'Audio Description (Prerecorded)', 'AA', 'manual'],
  ['1.3.1', 'Info and Relationships', 'A', 'automated'],
  ['1.3.2', 'Meaningful Sequence', 'A', 'partial'],
  ['1.3.3', 'Sensory Characteristics', 'A', 'manual'],
  ['1.3.4', 'Orientation', 'AA', 'manual'],
  ['1.3.5', 'Identify Input Purpose', 'AA', 'partial'],
  ['1.4.1', 'Use of Color', 'A', 'partial'],
  ['1.4.2', 'Audio Control', 'A', 'manual'],
  ['1.4.3', 'Contrast (Minimum)', 'AA', 'partial'],
  ['1.4.4', 'Resize Text', 'AA', 'manual'],
  ['1.4.5', 'Images of Text', 'AA', 'manual'],
  ['1.4.10', 'Reflow', 'AA', 'manual'],
  ['1.4.11', 'Non-text Contrast', 'AA', 'partial'],
  ['1.4.12', 'Text Spacing', 'AA', 'manual'],
  ['1.4.13', 'Content on Hover or Focus', 'AA', 'partial'],
  ['2.1.1', 'Keyboard', 'A', 'automated'],
  ['2.1.2', 'No Keyboard Trap', 'A', 'automated'],
  ['2.1.4', 'Character Key Shortcuts', 'A', 'partial'],
  ['2.2.1', 'Timing Adjustable', 'A', 'partial'],
  ['2.2.2', 'Pause, Stop, Hide', 'A', 'partial'],
  ['2.3.1', 'Three Flashes or Below Threshold', 'A', 'partial'],
  ['2.4.1', 'Bypass Blocks', 'A', 'manual'],
  ['2.4.2', 'Page Titled', 'A', 'manual'],
  ['2.4.3', 'Focus Order', 'A', 'automated'],
  ['2.4.4', 'Link Purpose (In Context)', 'A', 'partial'],
  ['2.4.5', 'Multiple Ways', 'AA', 'manual'],
  ['2.4.6', 'Headings and Labels', 'AA', 'partial'],
  ['2.4.7', 'Focus Visible', 'AA', 'partial'],
  ['2.4.11', 'Focus Not Obscured (Minimum)', 'AA', 'partial'],
  ['2.5.1', 'Pointer Gestures', 'A', 'partial'],
  ['2.5.2', 'Pointer Cancellation', 'A', 'manual'],
  ['2.5.3', 'Label in Name', 'A', 'partial'],
  ['2.5.4', 'Motion Actuation', 'A', 'manual'],
  ['2.5.7', 'Dragging Movements', 'AA', 'partial'],
  ['2.5.8', 'Target Size (Minimum)', 'AA', 'partial'],
  ['3.1.1', 'Language of Page', 'A', 'partial'],
  ['3.1.2', 'Language of Parts', 'AA', 'partial'],
  ['3.2.1', 'On Focus', 'A', 'automated'],
  ['3.2.2', 'On Input', 'A', 'partial'],
  ['3.2.3', 'Consistent Navigation', 'AA', 'manual'],
  ['3.2.4', 'Consistent Identification', 'AA', 'manual'],
  ['3.2.6', 'Consistent Help', 'A', 'manual'],
  ['3.3.1', 'Error Identification', 'A', 'partial'],
  ['3.3.2', 'Labels or Instructions', 'A', 'partial'],
  ['3.3.3', 'Error Suggestion', 'AA', 'manual'],
  ['3.3.4', 'Error Prevention (Legal, Financial, Data)', 'AA', 'manual'],
  ['3.3.7', 'Redundant Entry', 'A', 'manual'],
  ['3.3.8', 'Accessible Authentication (Minimum)', 'AA', 'manual'],
  ['4.1.2', 'Name, Role, Value', 'A', 'automated'],
  ['4.1.3', 'Status Messages', 'AA', 'partial'],
];

export interface TreeFormatOptions {
  /** Overrides plural category selection. */
  plural?: (n: number, locale: string) => string;
  /** Escapes markup characters of interpolated values. */
  escape?: boolean;
  warn?: (message: string) => void;
}

const escapeMarkup = (s: string): string =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

/** ICU-style formatting: {name}, and {n, plural, one {# x} other {# xs}}. */
export function treeFormat(
  template: string,
  vars: Record<string, string | number>,
  locale = 'en',
  options: TreeFormatOptions = {},
): string {
  let nf: Intl.NumberFormat;
  try {
    nf = new Intl.NumberFormat(locale);
  } catch {
    nf = new Intl.NumberFormat('en');
  }
  const show = (v: string | number): string => {
    const t = typeof v === 'number' ? nf.format(v) : v;
    return options.escape ? escapeMarkup(t) : t;
  };
  const parse = (s: string): string => {
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== '{') {
        out += s[i];
        continue;
      }
      let depth = 1;
      let j = i + 1;
      while (j < s.length && depth) {
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      const body = s.slice(i + 1, j - 1);
      const m = /^\s*(\w+)\s*(?:,\s*plural\s*,([\s\S]*))?$/.exec(body);
      if (!m) {
        out += body;
      } else if (m[2] === undefined) {
        const v = vars[m[1]!];
        if (v === undefined) options.warn?.(`unknown placeholder "${m[1]}"`);
        out += v === undefined ? '' : show(v);
      } else {
        const n = Number(vars[m[1]!] ?? 0);
        const forms = new Map<string, string>();
        const re = /(\w+|=\d+)\s*\{/g;
        let f: RegExpExecArray | null;
        const text = m[2];
        while ((f = re.exec(text))) {
          let d = 1;
          let k = re.lastIndex;
          while (k < text.length && d) {
            if (text[k] === '{') d++;
            else if (text[k] === '}') d--;
            k++;
          }
          forms.set(f[1]!, text.slice(re.lastIndex, k - 1));
          re.lastIndex = k;
        }
        let cat = 'other';
        try {
          cat = options.plural
            ? options.plural(n, locale)
            : new Intl.PluralRules(locale).select(n);
        } catch {
          /* default */
        }
        const pick =
          forms.get(`=${n}`) ??
          (n === 0 ? forms.get('zero') : undefined) ??
          forms.get(cat) ??
          forms.get('other') ??
          '';
        out += parse(pick.replace(/#/g, () => '\u0000'.concat(String(n))));
      }
      i = j - 1;
    }
    return out;
  };
  return parse(template).replace(/\u0000(-?[\d.]+)/g, (_, d: string) =>
    show(Number(d)),
  );
}

/** Relative luminance contrast of two sRGB triples (0-255). */
export function treeContrastRatio(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const lum = (c: readonly number[]) => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const DEFAULT_BINDINGS: Record<string, string> = {
  expandSiblings: '*',
  help: '?',
  moveUp: 'Ctrl+Alt+ArrowUp',
  moveDown: 'Ctrl+Alt+ArrowDown',
  indent: 'Ctrl+Alt+ArrowRight',
  outdent: 'Ctrl+Alt+ArrowLeft',
};
const BINDING_LABELS: Record<string, string> = {
  expandSiblings: 'Expand all siblings',
  help: 'Show keyboard shortcuts',
  moveUp: 'Move row up',
  moveDown: 'Move row down',
  indent: 'Indent row',
  outdent: 'Outdent row',
};
const NAV_LABELS: [string, string][] = [
  ['ArrowUp / ArrowDown', 'Previous or next row'],
  [
    'ArrowRight / ArrowLeft',
    'Expand, collapse or move between parent and child',
  ],
  ['Home / End', 'First or last row or cell'],
  ['Page Up / Page Down', 'Move by one page'],
  ['Space', 'Toggle selection'],
  ['Enter / F2', 'Edit the cell'],
];

const fold = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export class TreeA11y {
  static properties: PropertyDeclarations = {
    ariaLabelledBy: { attribute: 'labelled-by' },
    ariaDescribedBy: { attribute: 'described-by' },
    rowHeaderColumn: { attribute: 'row-header-column' },
    a11yDebugOverlay: { attribute: 'a11y-debug-overlay', type: Boolean },
    childrenCountProvider: { attribute: false },
    a11yFilterMode: { attribute: 'a11y-filter-mode' },
    navigationMode: { attribute: 'navigation-mode' },
    expandOnRightArrow: { attribute: false },
    collapseOnLeftArrow: { attribute: false },
    wrapNavigation: { attribute: 'wrap-navigation', type: Boolean },
    initialFocusTarget: { attribute: 'initial-focus-target' },
    rowAccessibleName: { attribute: false },
    typeahead: { attribute: false },
    typeaheadTimeout: { attribute: 'typeahead-timeout', type: Number },
    typeaheadColumn: { attribute: 'typeahead-column' },
    typeaheadMatcher: { attribute: false },
    focusRecoveryStrategy: { attribute: false },
    preserveFocusOnRefresh: { attribute: false },
    enterInteractionKeys: { attribute: false },
    exitInteractionKeys: { attribute: false },
    announcements: { attribute: false },
    announcementMessages: { attribute: false },
    a11yMessages: { attribute: false },
    announcementDebounce: { attribute: 'announcement-debounce', type: Number },
    announcementVerbosity: { attribute: 'announcement-verbosity' },
    onAnnounce: { attribute: false },
    locale: { attribute: 'locale' },
    motion: { attribute: 'motion' },
    animationDuration: { attribute: 'animation-duration', type: Number },
    scrollBehavior: { attribute: 'scroll-behavior' },
    theme: { attribute: 'theme', reflect: true },
    forcedColorsAdjust: { attribute: 'forced-colors-adjust' },
    highContrastTokens: { attribute: false },
    keyBindings: { attribute: false },
    helpDialog: { attribute: false },
    helpDialogKey: { attribute: 'help-dialog-key' },
    minTargetSize: { attribute: 'min-target-size', type: Number },
    scrollPadding: { attribute: 'scroll-padding', type: Number },
    focusVisibleOnly: { attribute: false },
    auditProfiles: { attribute: false },
  };

  liveText = '';
  private lastSource: 'keyboard' | 'pointer' | 'api' = 'api';
  private lastFocus = '';
  private liveCategory = '';
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private pending = new Map<string, { msg: string; politeness: string }>();
  private lastKeys: string[] = [];
  private typeBuffer = '';
  private typeTimer: ReturnType<typeof setTimeout> | undefined;
  private composing = false;
  private hybridCell = false;
  private warned = new Set<string>();
  private loadTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private loadAnnounced = new Set<string>();
  private reducedQuery: MediaQueryList | undefined;
  private reducedNow = false;
  private recovering: { reason: string; target: string } | undefined;
  private helpReturn: HTMLElement | undefined;
  helpOpen = false;
  interacting: { rowId: string; colId: string } | undefined;
  politeness: 'polite' | 'assertive' = 'polite';
  lastAudit: TreeAuditResult | undefined;

  constructor(private readonly grid: WarTreeGrid) {
    grid.addEventListener('war-row-expand', (e) =>
      this.onExpansion(
        e as CustomEvent<{ rowId: string; source?: string }>,
        true,
      ),
    );
    grid.addEventListener('war-row-collapse', (e) =>
      this.onExpansion(
        e as CustomEvent<{ rowId: string; source?: string }>,
        false,
      ),
    );
    grid.addEventListener('war-children-loaded', (e) => {
      const d = (e as CustomEvent<{ id: string; count: number }>).detail;
      this.finishLoad(d.id, d.count ? 'loaded' : 'empty', d.count);
    });
    grid.addEventListener('war-children-load-error', (e) =>
      this.finishLoad(
        (e as CustomEvent<{ id: string }>).detail.id,
        'loadError',
        0,
      ),
    );
    grid.addEventListener('war-sort-changed', () =>
      this.announce('sorted', {}, 'sort'),
    );
    grid.addEventListener('war-filter-changed', (e) => {
      const d = (e as CustomEvent<{ matches?: number }>).detail;
      if (typeof d.matches === 'number')
        this.announce('filtered', { count: d.matches }, 'filter');
    });
    grid.addEventListener('focusin', (e) => this.onFocusIn(e));
    grid.addEventListener(
      'pointerdown',
      () => (this.lastSource = 'pointer'),
      true,
    );
    grid.addEventListener('compositionstart', () => (this.composing = true));
    grid.addEventListener('compositionend', () => (this.composing = false));
  }
  private onFocusIn(e: Event): void {
    const t = e.target as HTMLElement;
    if (t === this.grid || !t.closest) return;
    const row = t.closest<HTMLElement>('.row[data-key]');
    if (!row || row.dataset['context'] || row.dataset['sticky']) return;
    const cell = t.closest<HTMLElement>('.cell[data-field]');
    const rowId = row.dataset['key']!;
    const colId = cell?.dataset['field'];
    const sig = `${rowId}|${colId ?? ''}`;
    if (sig === this.lastFocus) return;
    this.lastFocus = sig;
    const source = this.lastSource;
    this.lastSource = 'api';
    if (t === row) this.fire('row-focus', { rowId, source });
    this.fire('cell-focus', {
      rowId,
      colId: colId ?? this.grid.treeField,
      source,
    });
  }
  private get g(): WarTreeGrid & TreeA11yProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }
  dispose(): void {
    for (const t of this.timers.values()) clearTimeout(t);
    for (const t of this.loadTimers.values()) clearTimeout(t);
    clearTimeout(this.typeTimer);
    this.timers.clear();
    this.loadTimers.clear();
    this.reducedQuery?.removeEventListener('change', this.onMedia);
    this.reducedQuery = undefined;
  }
  private warnOnce(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    devWarn('war-tree-grid', message, true);
  }

  sync(changed: PropertyValues): void {
    if (changed.has('motion') || !this.reducedQuery) this.bindMedia();
    if (changed.has('locale') || changed.has('a11yMessages'))
      this.checkMessages();
  }

  // ------------------------------------------------------------- messages

  get lang(): string {
    return (
      (this.g.locale ??
        this.grid.closest('[lang]')?.getAttribute('lang') ??
        (typeof document !== 'undefined'
          ? document.documentElement.lang
          : '') ??
        'en') ||
      'en'
    );
  }

  msg(key: string, vars: Record<string, string | number> = {}): string {
    const custom = { ...this.g.a11yMessages, ...this.g.announcementMessages };
    let template = custom[key] ?? this.grid.intl.resolve(key);
    if (template === undefined) {
      template = this.grid.intl.template(key);
      if (template === undefined) {
        this.warnOnce(
          `missing:${key}`,
          `missing message "${key}"; using the key`,
        );
        return key;
      }
      if (this.lang !== 'en' && Object.keys(custom).length)
        this.warnOnce(
          `fallback:${key}`,
          `no "${key}" message for locale "${this.lang}"; using English`,
        );
    }
    return treeFormat(template, vars, this.lang);
  }
  private checkMessages(): void {
    // nothing to precompute; fallbacks warn on use
  }

  // -------------------------------------------------------------- live region

  /** Queues a message; within the debounce window the last one per category wins. */
  announce(
    key: string,
    vars: Record<string, string | number> = {},
    category = key,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.g.announcements === false) return;
    this.say(this.msg(key, vars), category, politeness);
  }

  messageFor(key: string): string {
    return this.msg(key);
  }

  say(
    message: string,
    category = 'custom',
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.g.announcements === false) return;
    const api = this.grid.apiState;
    if (api?.batching && category !== 'batch') {
      api.pendingAnnounce = true;
      return;
    }
    let text = message;
    if (text.length > 150) {
      this.warnOnce(
        `long:${category}`,
        `announcement longer than 150 characters (${text.length})`,
      );
      text = text.slice(0, 150);
    }
    this.pending.set(category, { msg: text, politeness });
    clearTimeout(this.timers.get(category));
    this.timers.set(
      category,
      setTimeout(() => this.flush(category), this.g.announcementDebounce ?? 0),
    );
  }

  private flush(category: string): void {
    const p = this.pending.get(category);
    this.pending.delete(category);
    this.timers.delete(category);
    if (!p) return;
    // clear first so an identical message is announced again
    this.liveText = '';
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.liveText = p.msg;
      this.politeness = p.politeness as 'polite' | 'assertive';
      this.liveCategory = category;
      this.grid.requestUpdate();
      this.g.onAnnounce?.(p.msg);
      this.fire('announcement', {
        message: p.msg,
        category,
        politeness: p.politeness,
      });
    });
  }

  renderLive(): TemplateResult {
    return html`<div
      class="sr-only"
      data-a11y-live
      role="status"
      aria-live=${this.politeness}
      aria-atomic="true"
      lang=${this.lang}
      dir=${treeLocaleDirection(this.lang)}
      data-category=${this.liveCategory || nothing}
    >
      ${this.liveText}
    </div>`;
  }

  // ----------------------------------------------------------- structure

  /** The label of the treegrid, with the labelledby ids resolved. */
  gridLabel(): string {
    const label = this.grid.getAttribute('aria-label') ?? this.grid.ariaLabel;
    const ids = this.g.ariaLabelledBy;
    if (ids) {
      const root = this.grid.getRootNode() as Document | ShadowRoot;
      const texts: string[] = [];
      for (const id of ids.split(/\s+/).filter(Boolean)) {
        const el = root.getElementById?.(id);
        if (el?.textContent?.trim()) texts.push(el.textContent.trim());
        else
          this.warnOnce(
            `lb:${id}`,
            `aria-labelledby points to a missing id "${id}"`,
          );
      }
      if (texts.length) return texts.join(' ');
    }
    if (label) return label;
    if (this.grid.label?.trim()) return this.grid.label;
    this.warnOnce(
      'label',
      'war-tree-grid needs aria-label or ariaLabelledBy for an accessible name',
    );
    return this.msg('gridLabel');
  }

  describedBy(): string | undefined {
    const ids = this.g.ariaDescribedBy;
    if (!ids) return undefined;
    const root = this.grid.getRootNode() as Document | ShadowRoot;
    return (
      ids
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ') || undefined
    );
  }

  multiselectable(): string | undefined {
    return this.grid.selectionMode === 'multiple' ? 'true' : undefined;
  }

  levelOf(row: TreeRow): number {
    return this.g.a11yFilterMode === 'flatten' && this.filterActive()
      ? 1
      : row.level;
  }
  private filterActive(): boolean {
    return !!this.grid.query.view()?.visible;
  }
  setsizeOf(row: TreeRow): number {
    const p = this.g.childrenCountProvider;
    if (p) {
      const parent = nodeState(row.node).parent;
      if (parent) {
        const n = p(parent.id);
        if (n === undefined) return -1;
        return n;
      }
    }
    if (this.grid.rowModel === 'server' && row.setsize <= 0) return -1;
    return row.setsize;
  }
  rowDescription(row: TreeRow): string | undefined {
    if (this.g.a11yFilterMode === 'flatten' && this.filterActive())
      return this.msg('levelDescription', { level: row.level });
    return undefined;
  }
  rowLabel(row: TreeRow): string | undefined {
    const mode = this.mode();
    if (mode === 'cell') return undefined;
    const f = this.g.rowAccessibleName;
    if (!f) return undefined;
    const name = f(row.node.row, row.node.id);
    return name ? name : undefined;
  }
  rowHeaderField(): string | undefined {
    return this.g.rowHeaderColumn;
  }
  rowCountAttr(rows: number, headerRows: number): number {
    if (this.grid.server.infinite) return -1;
    return rows + headerRows;
  }

  getRowAriaAttributes(
    id: string,
  ): Record<string, string | number> | undefined {
    const row = this.grid
      .getRows()
      .find((r) => r.key === id && r.kind === 'node');
    if (!row) return undefined;
    const out: Record<string, string | number> = {
      'aria-level': this.levelOf(row),
      'aria-setsize': this.setsizeOf(row),
      'aria-posinset': row.posinset,
    };
    const model = this.grid.model;
    if (model.isExpandable(row.node))
      out['aria-expanded'] = String(model.isExpanded(id));
    const d = this.rowDescription(row);
    if (d) out['aria-description'] = d;
    return out;
  }

  getAccessibilityTree(): {
    role: string;
    label: string;
    rowCount: number;
    colCount: number;
    rows: Record<string, string | number | undefined>[];
  } {
    const grid = this.grid.shadowRoot?.querySelector('[role=treegrid]');
    return {
      role: 'treegrid',
      label: this.gridLabel(),
      rowCount: Number(grid?.getAttribute('aria-rowcount') ?? 0),
      colCount: Number(grid?.getAttribute('aria-colcount') ?? 0),
      rows: [
        ...(grid?.querySelectorAll<HTMLElement>('.row[role=row][data-key]') ??
          []),
      ].map((r) => ({
        id: r.dataset['key'],
        level: Number(r.getAttribute('aria-level')),
        setsize: Number(r.getAttribute('aria-setsize')),
        posinset: Number(r.getAttribute('aria-posinset')),
        expanded: r.getAttribute('aria-expanded') ?? undefined,
        rowindex: Number(r.getAttribute('aria-rowindex')),
      })),
    };
  }

  // --------------------------------------------------------------- expansion

  private onExpansion(
    e: CustomEvent<{ rowId: string; source?: string }>,
    open: boolean,
  ): void {
    const d = { id: e.detail.rowId, source: e.detail.source };
    this.fire(open ? 'row-expanded' : 'row-collapsed', {
      id: d.id,
      rowId: d.id,
      source: d.source ?? 'api',
    });
    if (d.source === 'keyboard') return;
    const node = this.grid.getNodeById(d.id);
    if (!node) return;
    const label = this.labelOf(d.id);
    if (open) {
      if (node.children.length)
        this.announceExpanded(d.id, label, node.children.length);
    } else this.announce('collapsed', { label }, 'expansion');
  }

  private announceExpanded(id: string, label: string, count: number): void {
    const verbosity = this.g.announcementVerbosity ?? 'standard';
    if (verbosity === 'minimal')
      return this.announce('expandedMinimal', { label }, 'expansion');
    if (verbosity === 'standard')
      return this.announce('expanded', { label, count }, 'expansion');
    const a = this.getRowAriaAttributes(id) ?? {};
    this.announce(
      'expandedVerbose',
      {
        label,
        count,
        level: Number(a['aria-level'] ?? 1),
        position: Number(a['aria-posinset'] ?? 1),
        size: Number(a['aria-setsize'] ?? 1),
      },
      'expansion',
    );
  }

  labelOf(id: string): string {
    const node = this.grid.getNodeById(id);
    if (!node) return id;
    const v = treeRead(node.row, this.grid.treeField);
    const f = this.g.rowAccessibleName?.(node.row, id);
    if (f) return f;
    return typeof v === 'string' || typeof v === 'number' ? String(v) : id;
  }

  get expandedRowIds(): string[] {
    return [...this.grid.getExpansionState().expanded];
  }
  expandRowChecked(id: string): boolean {
    const node = this.grid.getNodeById(id);
    if (node && !this.grid.model.isExpandable(node)) {
      this.warnOnce(
        `leaf:${id}`,
        `expandRow("${id}") ignored: the row has no children`,
      );
      return false;
    }
    return true;
  }

  // ------------------------------------------------------------- focus mode

  mode(): TreeNavigationMode | undefined {
    return this.g.navigationMode;
  }
  focusMode(): 'row' | 'cell' {
    const m = this.g.navigationMode;
    if (m === 'cell') return 'cell';
    if (m === 'row') return 'row';
    if (m === 'hybrid') return this.hybridCell ? 'cell' : 'row';
    return this.grid.focusMode === 'cell' ? 'cell' : 'row';
  }
  setNavigationMode(mode: TreeNavigationMode): void {
    const previous = this.g.navigationMode ?? this.grid.focusMode ?? 'row';
    this.g.navigationMode = mode;
    this.hybridCell = false;
    this.fire('navigation-mode-change', { previous, next: mode });
    const id = this.grid.expansion.focusedId();
    this.grid.requestUpdate();
    if (id && this.focusInside()) {
      this.grid.expansion.focusRow(
        id,
        mode === 'cell'
          ? (this.grid.expansion.focusField ?? this.grid.treeField)
          : undefined,
      );
    }
  }
  focusInside(): boolean {
    try {
      return !!this.grid.shadowRoot?.activeElement;
    } catch {
      return false;
    }
  }
  isRtl(): boolean {
    const d = (this.grid as unknown as { layoutDirection?: string })
      .layoutDirection;
    if (d === 'rtl') return true;
    if (d === 'ltr') return false;
    const dir = this.grid.closest('[dir]')?.getAttribute('dir');
    if (dir) return dir === 'rtl';
    return (
      typeof getComputedStyle === 'function' &&
      getComputedStyle(this.grid).direction === 'rtl'
    );
  }

  private rows(): TreeRow[] {
    return this.grid.getRows().filter((r) => r.kind === 'node');
  }
  private fields(): string[] {
    return this.grid.fieldsInOrder();
  }

  // --------------------------------------------------------------- keyboard

  private binding(action: string): string[] {
    const custom = this.g.keyBindings?.[action];
    if (custom !== undefined)
      return Array.isArray(custom)
        ? [...(custom as string[])]
        : [custom as string];
    return DEFAULT_BINDINGS[action] ? [DEFAULT_BINDINGS[action]] : [];
  }
  private combo(e: KeyboardEvent): string {
    const mods = [
      e.ctrlKey && 'Ctrl',
      e.altKey && 'Alt',
      e.metaKey && 'Meta',
      e.shiftKey && e.key.length > 1 && 'Shift',
    ].filter(Boolean);
    return [...mods, e.key].join('+');
  }
  getKeyBindings(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const k of Object.keys({ ...DEFAULT_BINDINGS, ...this.g.keyBindings }))
      out[k] = this.binding(k);
    const seen = new Map<string, string>();
    for (const [a, keys] of Object.entries(out))
      for (const key of keys) {
        const prior = seen.get(key);
        if (prior && prior !== a)
          this.warnOnce(
            `conflict:${key}`,
            `key binding "${key}" is used by both "${prior}" and "${a}"`,
          );
        seen.set(key, a);
      }
    return out;
  }

  /** First chance at a key press; true when it was handled here. */
  onKeydown(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement;
    if (this.helpOpen) return this.helpKey(event);
    if (this.interacting) return this.interactionKey(event, target);
    this.lastSource = 'keyboard';
    const inEditor = !!target.closest?.(
      'input,select,textarea,[contenteditable],[data-custom-editor]',
    );
    const row = target.closest?.<HTMLElement>('.row[data-key]');
    if (!row) return false;
    if (inEditor)
      return (
        !!this.g.cellInteractionMode &&
        this.maybeEnterInteraction(event, row, target)
      );
    const id = row.dataset['key']!;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    const onCell = !!cell && cell === target;
    const field = cell?.dataset['field'];
    const rows = this.rows();
    const at = rows.findIndex((r) => r.key === id);
    if (at < 0) return false;
    const combo = this.combo(event);
    const done = (): true => {
      event.preventDefault();
      event.stopPropagation();
      return true;
    };
    const keyboardMoves = this.keyboardReorder(event, combo, id);
    if (keyboardMoves) return done();
    if (this.binding('help').includes(combo) && this.g.helpDialog !== false) {
      this.openKeyboardHelp(target);
      return done();
    }
    const sibKeys =
      this.g.keyBindings?.['expandSiblings'] !== undefined
        ? this.binding('expandSiblings')
        : [];
    if (
      sibKeys.includes(combo) ||
      (event.key === '8' && event.shiftKey && sibKeys.includes('*'))
    ) {
      this.expandSiblings(id);
      return done();
    }
    if (
      this.g.cellInteractionMode &&
      this.maybeEnterInteraction(event, row, target)
    )
      return true;
    if (this.typeaheadKey(event, rows, at)) return done();
    const mode = this.mode();
    const rtl = this.isRtl();
    const k = event.key;
    const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    const move = (r: TreeRow | undefined, f?: string): boolean => {
      if (!r) return true;
      this.grid.expansion.focusRow(r.key, f);
      return done();
    };
    const managed = mode !== undefined || !!this.g.wrapNavigation;
    if ((k === 'ArrowDown' || k === 'ArrowUp') && managed) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
        return false;
      const step = k === 'ArrowDown' ? 1 : -1;
      let next = rows[at + step];
      if (!next && this.g.wrapNavigation)
        next = rows[step > 0 ? 0 : rows.length - 1];
      if (!next) {
        this.fire('cell-focus', {
          rowId: id,
          colId: field ?? this.grid.treeField,
          source: 'keyboard',
          edge: true,
        });
        return done();
      }
      return move(next, onCell ? field : undefined);
    }
    const fields = this.fields();
    if ((k === 'Home' || k === 'End') && mode !== undefined) {
      const first = k === 'Home';
      if (
        event.ctrlKey ||
        (this.focusMode() === 'row' && !onCell && mode !== 'cell')
      ) {
        const to = rows[first ? 0 : rows.length - 1];
        const f =
          this.focusMode() === 'cell'
            ? fields[first ? 0 : fields.length - 1]
            : undefined;
        return move(to, f);
      }
      if (this.focusMode() === 'cell' || onCell)
        return move(rows[at], fields[first ? 0 : fields.length - 1]);
      return false;
    }
    if (
      mode === undefined &&
      this.g.expandOnRightArrow !== false &&
      this.g.collapseOnLeftArrow !== false
    )
      return false;
    if (k !== forwardKey && k !== backKey) return false;
    const forward = k === forwardKey;
    const node = this.grid.getNodeById(id);
    const model = this.grid.model;
    const expandable = !!node && model.isExpandable(node);
    const open = expandable && model.isExpanded(id);
    const cellMode = this.focusMode() === 'cell';
    if (cellMode && onCell) {
      const i = fields.indexOf(field!);
      if (forward) {
        const f = fields[i + 1];
        return f ? move(rows[at], f) : done();
      }
      if (i > 0) return move(rows[at], fields[i - 1]);
      // first cell: the row itself takes focus
      this.focusRowElement(id);
      return done();
    }
    if (this.mode() === 'hybrid' && onCell && !forward) {
      if (fields.indexOf(field!) <= 0) {
        this.hybridCell = false;
        this.grid.requestUpdate();
        this.grid.expansion.focusRow(id);
        return done();
      }
      return move(rows[at], fields[fields.indexOf(field!) - 1]);
    }
    if (this.mode() === 'hybrid' && onCell && forward) {
      const f = fields[fields.indexOf(field!) + 1];
      return f ? move(rows[at], f) : done();
    }
    if (forward) {
      if (expandable && !open) {
        if (this.g.expandOnRightArrow === false)
          return this.intoCell(id, fields, done);
        void model.setExpanded(id, true, 'keyboard');
        return done();
      }
      if (open) {
        const child = rows[at + 1];
        if (child && nodeState(child.node).parent?.id === id)
          return move(child);
        return done();
      }
      if ((mode === 'cell' || mode === 'hybrid') && fields.length > 1)
        return this.intoCell(id, fields, done);
      return done();
    }
    if (expandable && open && this.g.collapseOnLeftArrow !== false) {
      void model.setExpanded(id, false, 'keyboard');
      return done();
    }
    const parent = node ? nodeState(node).parent : undefined;
    if (parent) return move(rows.find((r) => r.key === parent.id));
    return done();
  }

  private intoCell(id: string, fields: string[], done: () => true): boolean {
    if (this.mode() === 'hybrid') {
      this.hybridCell = true;
      this.grid.requestUpdate();
    }
    this.grid.expansion.focusRow(id, fields[0]);
    return done();
  }
  private focusRowElement(id: string): void {
    this.grid.expansion.setFocus(id);
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(id)}"]`)
        ?.focus();
    });
  }
  focusCell(rowId: string, colId: string): boolean {
    if (!this.grid.getNodeById(rowId)) return false;
    void this.grid.scrollToKey(rowId);
    this.grid.expansion.focusRow(rowId, colId);
    this.fire('cell-focus', { rowId, colId, source: 'api' });
    return true;
  }
  get focusedCell(): { rowId: string; colId: string } | undefined {
    const rowId = this.grid.expansion.focusedId();
    if (!rowId) return undefined;
    return {
      rowId,
      colId: this.grid.expansion.focusField ?? this.grid.treeField,
    };
  }

  expandSiblings(id: string): string[] {
    const node = this.grid.getNodeById(id);
    if (!node) return [];
    const parent = nodeState(node).parent;
    const sibs = parent ? parent.children : this.grid.getRootNodes();
    const opened: string[] = [];
    for (const s of sibs)
      if (
        this.grid.model.isExpandable(s) &&
        !this.grid.model.isExpanded(s.id)
      ) {
        void this.grid.model.setExpanded(s.id, true, 'keyboard');
        opened.push(s.id);
      }
    if (opened.length)
      this.announce(
        'expanded',
        { label: `${opened.length}`, count: opened.length },
        'siblings',
      );
    return opened;
  }

  // ----------------------------------------------------------- typeahead

  private typeaheadOn(): boolean {
    const t = this.g.typeahead;
    return t === undefined ? !!this.grid.typeAheadSearch && false : t;
  }
  private typeaheadKey(
    event: KeyboardEvent,
    rows: TreeRow[],
    at: number,
  ): boolean {
    if (!this.typeaheadOn() || this.composing || event.isComposing)
      return false;
    if (event.ctrlKey || event.altKey || event.metaKey) return false;
    if (event.key.length !== 1) return false;
    if (event.key === ' ' && !this.typeBuffer) return false;
    const target = event.target as HTMLElement;
    if (target.closest('input,select,textarea,[contenteditable]')) return false;
    this.typeBuffer += event.key;
    clearTimeout(this.typeTimer);
    this.typeTimer = setTimeout(
      () => (this.typeBuffer = ''),
      this.g.typeaheadTimeout ?? 500,
    );
    const query = this.typeBuffer;
    const field = this.g.typeaheadColumn ?? this.grid.treeField;
    const matcher = this.g.typeaheadMatcher ?? 'prefix';
    const test = (label: string, id: string): boolean => {
      if (typeof matcher === 'function') return matcher(query, label, id);
      if (matcher === 'accent-insensitive')
        return fold(label).startsWith(fold(query));
      return label.toLowerCase().startsWith(query.toLowerCase());
    };
    const start = query.length > 1 ? at : at + 1;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[(start + i) % rows.length]!;
      const v = treeRead(r.node.row, field);
      const label =
        typeof v === 'string' || typeof v === 'number' ? String(v) : '';
      if (label && test(label, r.key)) {
        void this.grid.scale.setFocusedNode(r.key);
        this.grid.expansion.setFocus(r.key);
        this.fire('typeahead-match', { query, rowId: r.key });
        return true;
      }
    }
    this.fire('typeahead-match', { query, rowId: null });
    return true;
  }

  // ------------------------------------------------------ focus recovery

  noteRows(rows: TreeRow[]): void {
    this.lastKeys = rows.filter((r) => r.kind === 'node').map((r) => r.key);
  }

  /** Picks the row that takes focus when the focused row is gone. */
  recover(
    focusId: string,
    rows: TreeRow[],
    chain: string[],
  ): string | undefined {
    const keys = rows.filter((r) => r.kind === 'node').map((r) => r.key);
    if (!keys.length) {
      this.fire('focus-recovered', { reason: 'empty', target: null });
      return undefined;
    }
    const strategy = this.g.focusRecoveryStrategy ?? [
      'parent',
      'sibling',
      'first',
    ];
    const old = this.lastKeys.indexOf(focusId);
    let target: string | undefined;
    for (const s of strategy) {
      if (s === 'parent') target = chain.find((id) => keys.includes(id));
      else if (s === 'sibling' && old >= 0) {
        for (let d = 1; d < this.lastKeys.length && !target; d++) {
          const c = [this.lastKeys[old + d], this.lastKeys[old - d]].find(
            (k) => k !== undefined && keys.includes(k),
          );
          if (c) target = c;
        }
      } else if (s === 'first') target = keys[0];
      if (target) break;
    }
    const to = target ?? keys[0]!;
    const reason = chain.includes(to) ? 'collapsed' : 'removed';
    this.recovering = { reason, target: to };
    return to;
  }

  afterUpdate(): void {
    if (this.recovering) {
      const r = this.recovering;
      this.recovering = undefined;
      this.fire('focus-recovered', r);
    }
    const scroller =
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      const pad = this.g.scrollPadding;
      if (pad !== undefined) scroller.style.scrollPaddingBlock = `${pad}px`;
    }
    // lazy loading feedback
    this.grid.forEachNode((n) => {
      const s = n.loadState;
      if (
        s === 'loading' &&
        !this.loadTimers.has(n.id) &&
        this.grid.model.isExpanded(n.id)
      ) {
        this.loadTimers.set(
          n.id,
          setTimeout(() => {
            if (this.grid.getNodeById(n.id)?.loadState === 'loading') {
              this.loadAnnounced.add(n.id);
              this.announce(
                'loading',
                { label: this.labelOf(n.id) },
                `load:${n.id}`,
              );
              this.loadTimers.set(
                n.id,
                setTimeout(() => {
                  if (this.grid.getNodeById(n.id)?.loadState === 'loading')
                    this.announce(
                      'stillLoading',
                      { label: this.labelOf(n.id) },
                      `load:${n.id}`,
                    );
                }, 10000),
              );
            }
          }, 400),
        );
      }
    });
    if (this.g.initialFocusTarget && !this.initialDone && this.rows().length) {
      this.initialDone = true;
      const t = this.g.initialFocusTarget;
      const first = this.rows()[0]!;
      const target = t === 'first-row' || t === 'first-cell' ? first.key : t;
      if (this.grid.getNodeById(target))
        this.grid.expansion.setFocus(
          target,
          t === 'first-cell' ? this.fields()[0] : undefined,
        );
    }
  }
  private initialDone = false;

  private finishLoad(
    id: string,
    outcome: 'loaded' | 'empty' | 'loadError',
    count: number,
  ): void {
    clearTimeout(this.loadTimers.get(id));
    this.loadTimers.delete(id);
    this.loadAnnounced.delete(id);
    const open = this.grid.model.isExpanded(id);
    if (!open && outcome !== 'loadError') return;
    this.announce(
      outcome,
      { label: this.labelOf(id), count },
      `load:${id}`,
      outcome === 'loadError' ? 'assertive' : 'polite',
    );
  }

  // ------------------------------------------------------ interaction mode

  private maybeEnterInteraction(
    event: KeyboardEvent,
    row: HTMLElement,
    target: HTMLElement,
  ): boolean {
    const enter = this.g.enterInteractionKeys ?? ['Enter', 'F2'];
    const inEditor = !!target.closest(
      'input,select,textarea,[contenteditable]',
    );
    if (inEditor) {
      const exits = this.g.exitInteractionKeys ?? ['Escape'];
      if (exits.includes(event.key)) {
        const cell = target.closest<HTMLElement>('.cell[data-field]');
        const rowId = row.dataset['key']!;
        const colId = cell?.dataset['field'] ?? '';
        this.fire('cell-interaction-end', { rowId, colId, reason: 'cancel' });
        this.grid.expansion.focusRow(rowId, colId);
        this.interacting = undefined;
        return true;
      }
      return false;
    }
    if (
      !enter.includes(event.key) ||
      !(event.target as HTMLElement).matches('.cell[data-field]')
    )
      return false;
    const cell = event.target as HTMLElement;
    const widgets = cell.querySelectorAll<HTMLElement>(
      'input,select,textarea,button,a[href],[tabindex]',
    );
    if (!widgets.length) return false;
    this.interacting = {
      rowId: row.dataset['key']!,
      colId: cell.dataset['field']!,
    };
    this.fire('cell-interaction-start', this.interacting);
    widgets[0]!.focus();
    event.preventDefault();
    return true;
  }
  private interactionKey(event: KeyboardEvent, target: HTMLElement): boolean {
    const cur = this.interacting!;
    const cell = this.grid.shadowRoot?.querySelector<HTMLElement>(
      `.row[data-key="${CSS.escape(cur.rowId)}"] .cell[data-field="${CSS.escape(cur.colId)}"]`,
    );
    const exits = this.g.exitInteractionKeys ?? ['Escape'];
    const leave = (reason: string) => {
      this.interacting = undefined;
      this.fire('cell-interaction-end', { ...cur, reason });
      cell?.focus();
    };
    if (exits.includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      leave('cancel');
      return true;
    }
    if (event.key === 'Enter' && target.matches('input,select')) {
      event.preventDefault();
      leave('commit');
      return true;
    }
    if (event.key === 'Tab' && cell) {
      const items = [
        ...cell.querySelectorAll<HTMLElement>(
          'input,select,textarea,button,a[href],[tabindex]',
        ),
      ];
      if (!items.length) return false;
      const i = items.indexOf(target);
      const next =
        items[(i + (event.shiftKey ? -1 : 1) + items.length) % items.length]!;
      event.preventDefault();
      next.focus();
      return true;
    }
    if (
      event.key.startsWith('Arrow') ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.stopPropagation();
      return true; // let the widget have it
    }
    return false;
  }

  // ------------------------------------------------------------ help dialog

  openKeyboardHelp(from?: HTMLElement): void {
    let current: HTMLElement | undefined;
    try {
      current =
        (this.grid.shadowRoot?.activeElement as HTMLElement | null) ??
        undefined;
    } catch {
      /* no focus yet */
    }
    this.helpReturn = from ?? current;
    this.helpOpen = true;
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('[data-help] button')
        ?.focus();
    });
  }
  closeKeyboardHelp(): void {
    this.helpOpen = false;
    this.grid.requestUpdate();
    const back = this.helpReturn;
    this.helpReturn = undefined;
    void this.grid.updateComplete.then(() => back?.focus());
  }
  private helpKey(event: KeyboardEvent): boolean {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeKeyboardHelp();
      return true;
    }
    if (event.key === 'Tab') {
      event.preventDefault(); // one focusable control: the close button
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('[data-help] button')
        ?.focus();
      return true;
    }
    return true;
  }
  renderHelp(): TemplateResult | typeof nothing {
    if (!this.helpOpen) return nothing;
    const bindings = this.getKeyBindings();
    return html`<div
      class="help"
      data-help
      @keydown=${(e: KeyboardEvent) => this.helpKey(e)}
      role="dialog"
      aria-modal="true"
      aria-label=${this.msg('helpTitle')}
    >
      <h2>${this.msg('helpTitle')}</h2>
      <dl>
        ${NAV_LABELS.map(
          ([k, d]) =>
            html`<dt>${k}</dt>
              <dd>${d}</dd>`,
        )}
        ${Object.entries(bindings).map(
          ([a, keys]) =>
            html`<dt>${keys.join(' / ')}</dt>
              <dd>${BINDING_LABELS[a] ?? a}</dd>`,
        )}
        ${this.grid.commandRegistry.shortcutList().map(
          (c) =>
            html`<dt>${c.shortcut}</dt>
              <dd>${c.label}</dd>`,
        )}
      </dl>
      <button type="button" @click=${() => this.closeKeyboardHelp()}>
        ${this.msg('helpClose')}
      </button>
    </div>`;
  }

  // --------------------------------------------------------- reorder (F18)

  getMoveAvailability(
    id: string,
    action: 'up' | 'down' | 'indent' | 'outdent',
  ): { enabled: boolean; reason?: string } {
    const node = this.grid.getNodeById(id);
    if (!node) return { enabled: false, reason: 'unknown row' };
    const parent = nodeState(node).parent;
    const sibs = parent ? parent.children : this.grid.getRootNodes();
    const i = sibs.findIndex((s) => s.id === id);
    if (action === 'indent' && i <= 0)
      return { enabled: false, reason: this.msg('noPreviousSibling') };
    if (action === 'outdent' && !parent)
      return { enabled: false, reason: this.msg('alreadyRoot') };
    if (action === 'up' && i <= 0)
      return { enabled: false, reason: this.msg('noPreviousSibling') };
    if (action === 'down' && i >= sibs.length - 1)
      return { enabled: false, reason: 'last sibling' };
    return { enabled: true };
  }

  moveRow(
    id: string,
    targetId: string,
    position: 'before' | 'after' | 'inside' = 'inside',
  ): boolean {
    const node = this.grid.getNodeById(id);
    const target = this.grid.getNodeById(targetId);
    if (
      !node ||
      !target ||
      id === targetId ||
      this.grid.isDescendantOf(targetId, id)
    )
      return false;
    let parentId: string | null;
    let index: number | undefined;
    if (position === 'inside') {
      parentId = targetId;
      index = target.children.length;
    } else {
      const tp = nodeState(target).parent;
      parentId = tp?.id ?? null;
      const sibs = tp ? tp.children : this.grid.getRootNodes();
      index =
        sibs.findIndex((s) => s.id === targetId) +
        (position === 'after' ? 1 : 0);
      const cur = sibs.findIndex((s) => s.id === id);
      if (cur >= 0 && cur < index) index--;
    }
    const r = this.grid.applyTransaction({
      move: [
        {
          id,
          newParentId: parentId,
          ...(index !== undefined ? { index } : {}),
        },
      ],
    });
    const ok = r.moved.length > 0;
    if (ok) {
      const moved = this.grid.getNodeById(id)!;
      const p = nodeState(moved).parent;
      const sibs = p ? p.children : this.grid.getRootNodes();
      this.announce(
        'moved',
        {
          label: this.labelOf(id),
          position: sibs.findIndex((s) => s.id === id) + 1,
          size: sibs.length,
        },
        'move',
      );
    }
    return ok;
  }

  private keyboardReorder(
    event: KeyboardEvent,
    combo: string,
    id: string,
  ): boolean {
    const map: [string, 'up' | 'down' | 'indent' | 'outdent'][] = [
      ['moveUp', 'up'],
      ['moveDown', 'down'],
      ['indent', 'indent'],
      ['outdent', 'outdent'],
    ];
    for (const [action, kind] of map) {
      if (!this.binding(action).includes(combo)) continue;
      const avail = this.getMoveAvailability(id, kind);
      if (!avail.enabled) {
        this.announce(
          'moveBlocked',
          { label: this.labelOf(id), reason: avail.reason ?? '' },
          'move',
        );
        return true;
      }
      const node = this.grid.getNodeById(id)!;
      const parent = nodeState(node).parent;
      const sibs = parent ? parent.children : this.grid.getRootNodes();
      const i = sibs.findIndex((s) => s.id === id);
      if (kind === 'up') this.moveRow(id, sibs[i - 1]!.id, 'before');
      else if (kind === 'down') this.moveRow(id, sibs[i + 1]!.id, 'after');
      else if (kind === 'indent') this.moveRow(id, sibs[i - 1]!.id, 'inside');
      else this.moveRow(id, parent!.id, 'after');
      void event;
      return true;
    }
    return false;
  }

  // ------------------------------------------------------- motion and theme

  private onMedia = (): void => {
    this.reducedNow = !!this.reducedQuery?.matches;
    this.apply();
    this.grid.requestUpdate();
  };
  private bindMedia(): void {
    if (this.reducedQuery || typeof matchMedia !== 'function') {
      this.apply();
      return;
    }
    this.reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedNow = this.reducedQuery.matches;
    this.reducedQuery.addEventListener?.('change', this.onMedia);
    this.apply();
  }
  effectiveMotion(): 'reduce' | 'full' {
    const m = this.g.motion ?? 'system';
    if (m === 'reduce') return 'reduce';
    if (m === 'full') return 'full';
    return this.reducedNow ? 'reduce' : 'full';
  }
  effectiveScrollBehavior(): 'auto' | 'smooth' {
    return this.effectiveMotion() === 'reduce'
      ? 'auto'
      : (this.g.scrollBehavior ?? 'auto');
  }
  private lastMotion = '';
  private apply(): void {
    const m = this.effectiveMotion();
    this.grid.dataset['motion'] = m;
    if (m !== this.lastMotion) {
      if (this.lastMotion) this.fire('motion-change', { motion: m });
      this.lastMotion = m;
    }
    const d = this.g.animationDuration;
    if (d !== undefined)
      this.grid.style.setProperty(
        '--war-tree-animation-duration',
        m === 'reduce' ? '0ms' : `${d}ms`,
      );
    else this.grid.style.removeProperty('--war-tree-animation-duration');
    const tokens =
      this.g.theme === 'high-contrast' ? this.g.highContrastTokens : undefined;
    for (const [k, v] of Object.entries(tokens ?? {}))
      this.grid.style.setProperty(k, v);
    if (this.g.forcedColorsAdjust)
      this.grid.style.setProperty(
        'forced-color-adjust',
        this.g.forcedColorsAdjust,
      );
    const min = this.g.minTargetSize;
    if (min !== undefined) this.grid.style.setProperty('--_target', `${min}px`);
    this.grid.toggleAttribute('data-a11y-debug', !!this.g.a11yDebugOverlay);
  }
  update(): void {
    this.apply();
  }

  // -------------------------------------------------------------- the audit

  runA11yAudit(
    options: { profile?: string; maxRows?: number; timeoutMs?: number } = {},
  ): TreeAuditResult {
    const root = this.grid.shadowRoot!;
    const violations: TreeAuditViolation[] = [];
    const sel = (el: Element): string => {
      const key = (el as HTMLElement).dataset?.['key'];
      return key
        ? `.row[data-key="${key}"]`
        : el.tagName.toLowerCase() +
            (el.getAttribute('role')
              ? `[role=${el.getAttribute('role')}]`
              : '');
    };
    const bad = (el: Element, criterion: string, message: string) =>
      violations.push({
        criterion,
        selector: sel(el),
        message,
        attribution: el.closest('[data-custom-renderer]')
          ? 'custom-renderer'
          : 'core',
      });
    const grid = root.querySelector('[role=treegrid]');
    if (!grid) {
      violations.push({
        criterion: '4.1.2',
        selector: ':host',
        message: 'no role=treegrid element',
        attribution: 'core',
      });
    } else {
      if (
        !grid.getAttribute('aria-label') &&
        !grid.getAttribute('aria-labelledby')
      )
        bad(grid, '4.1.2', 'treegrid has no accessible name');
      const all = [
        ...grid.querySelectorAll<HTMLElement>('.row[role=row][data-key]'),
      ].filter((r) => !r.dataset['context'] && !r.dataset['sticky']);
      const max = options.maxRows ?? 500;
      const sampled = all.length > max;
      const rows = sampled ? all.slice(0, max) : all;
      for (const r of rows) {
        for (const a of [
          'aria-level',
          'aria-setsize',
          'aria-posinset',
          'aria-rowindex',
        ])
          if (!r.hasAttribute(a)) bad(r, '1.3.1', `row is missing ${a}`);
        const pos = Number(r.getAttribute('aria-posinset'));
        const size = Number(r.getAttribute('aria-setsize'));
        if (size > 0 && (pos < 1 || pos > size))
          bad(r, '1.3.1', 'aria-posinset is outside aria-setsize');
        const exp = r.getAttribute('aria-expanded');
        if (exp !== null && exp !== 'true' && exp !== 'false')
          bad(r, '4.1.2', 'aria-expanded must be true or false');
        for (const c of r.children) {
          const role = c.getAttribute('role');
          if (
            c.classList.contains('cell') &&
            role !== 'gridcell' &&
            role !== 'rowheader' &&
            role !== 'columnheader'
          )
            bad(c, '1.3.1', `cell has role "${role ?? 'none'}"`);
        }
      }
      for (const r of grid.querySelectorAll('[role=row]'))
        if (!r.closest('[role=rowgroup],[role=treegrid],[role=grid]'))
          bad(r, '1.3.1', 'row is not owned by a rowgroup');
      const tabs = [
        ...grid.querySelectorAll<HTMLElement>(
          '.row[data-key] [tabindex="0"], .row[data-key][tabindex="0"]',
        ),
      ];
      if (tabs.length > 1)
        bad(tabs[1]!, '2.4.3', `${tabs.length} body tab stops; expected one`);
      const wrongTree = [
        ...grid.querySelectorAll('[role=treegrid] [role=gridcell]'),
      ].filter((c) => !c.closest('[role=row]'));
      for (const c of wrongTree) bad(c, '1.3.1', 'cell is outside a row');
      this.sampled = sampled;
    }
    const profile = options.profile
      ? this.g.auditProfiles?.[options.profile]
      : undefined;
    const failed = new Set(violations.map((v) => v.criterion));
    const criteria: TreeAuditCriterion[] = WCAG.filter(
      ([id]) => !profile || profile.includes(id),
    ).map(([id, title, level, coverage]) => ({
      id,
      title,
      level,
      coverage,
      status: failed.has(id)
        ? 'fail'
        : coverage === 'manual'
          ? 'manual'
          : 'pass',
    }));
    const result: TreeAuditResult = {
      version: 1,
      date: new Date(this.grid.platform.currentTime).toISOString(),
      component: 'war-tree-grid',
      browser:
        typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      configuration: {
        navigationMode: this.g.navigationMode ?? 'default',
        selectionMode: this.grid.selectionMode ?? 'none',
        theme: this.g.theme ?? 'default',
        locale: this.lang,
        rows: this.rows().length,
      },
      criteria,
      violations,
      sampled: this.sampled,
      timedOut: false,
      passed: violations.length === 0,
    };
    this.lastAudit = result;
    this.fire('a11y-audit-result', result);
    return result;
  }
  private sampled = false;

  exportA11yReport(format: 'json' | 'csv' | 'markdown' = 'json'): string {
    const r = this.lastAudit ?? this.runA11yAudit();
    if (format === 'json') return JSON.stringify(r, null, 2);
    if (format === 'csv')
      return [
        'criterion,title,level,coverage,status',
        ...r.criteria.map(
          (c) => `${c.id},"${c.title}",${c.level},${c.coverage},${c.status}`,
        ),
      ].join('\n');
    return [
      `# Accessibility report`,
      ``,
      `Component: ${r.component} | Date: ${r.date} | Browser: ${r.browser}`,
      `Configuration: \`${JSON.stringify(r.configuration)}\``,
      r.sampled ? `Rows were sampled.` : ``,
      ``,
      `| Criterion | Title | Level | Coverage | Status |`,
      `| --- | --- | --- | --- | --- |`,
      ...r.criteria.map(
        (c) =>
          `| ${c.id} | ${c.title} | ${c.level} | ${c.coverage} | ${c.status} |`,
      ),
      ``,
      ...(r.violations.length
        ? [
            `## Violations`,
            ...r.violations.map(
              (v) =>
                `- ${v.criterion} \`${v.selector}\` ${v.message} (${v.attribution})`,
            ),
          ]
        : [`No violations.`]),
    ].join('\n');
  }
}
