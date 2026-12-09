/** Editing of bar values and category order, with history and validation. */
import { html, nothing, svg } from 'lit';
import type { Geometry } from './bar-chart-annotations.js';
import {
  bulkValue,
  editStack,
  limitsOf,
  magnet,
  moved,
  round,
  toStep,
} from './bar-chart-edit-rules.js';
import type {
  WarBarChartChange,
  WarBarChartEditContext,
  WarBarChartEditing,
  WarBarChartValidation,
} from './bar-chart-edit-types.js';
import { readPath, type BarShape } from './bar-chart-layout.js';

type Accessor = string | number | ((datum: unknown) => unknown);

export interface EditHost {
  readonly options: WarBarChartEditing | undefined;
  data: unknown;
  readonly defaultData: unknown;
  readonly geometry: Geometry;
  readonly categoryKey: Accessor;
  readonly seriesKeys: Accessor[];
  readonly seriesNames: string[];
  readonly seriesEditable: boolean[];
  readonly selectedKeys: string[];
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly updateComplete: Promise<boolean>;
  emit: (
    name: string,
    detail: unknown,
    options?: { cancelable: boolean },
  ) => boolean;
  format: (value: number) => string;
  announce: (message: string) => void;
  requestUpdate: () => void;
}

interface Target {
  category: string;
  series: number;
}

export interface WarBarChartEditOptions {
  recordHistory?: boolean;
  validate?: boolean;
}

const templates = {
  commit: '{category} {series} set to {value}',
  reject: 'Change rejected: {message}',
  undo: 'Undone',
  redo: 'Redone',
  pick: '{category} picked up',
  move: '{category} moved to position {position}',
  drop: '{category} dropped at position {position}',
  cancel: 'Edit cancelled',
};

export class EditController {
  /** Value being dragged or typed, before it is committed. */
  draft: (Target & { value: number; previous: number }) | undefined;
  typing = false;
  message = '';
  pending = new Set<string>();
  picked: { category: string; start: unknown[] } | undefined;
  insertion = -1;
  expand: { min: number; max: number } | undefined;
  private past: unknown[][] = [];
  private future: unknown[][] = [];
  private group: unknown[] | undefined;
  private original = new Map<string, number>();
  private dirty = false;
  private seeded = false;

  constructor(private readonly host: EditHost) {}

  private get options(): WarBarChartEditing {
    return this.host.options ?? {};
  }

  get enabled(): boolean {
    return Boolean(this.options.enabled);
  }

  /** Uses `defaultData` once when no data was given. */
  seed(): void {
    const rows = this.host.data;
    if (this.seeded || !this.host.defaultData) return;
    this.seeded = true;
    if (!Array.isArray(rows) || !rows.length)
      this.host.data = this.host.defaultData;
  }

  private rows(): unknown[] {
    return Array.isArray(this.host.data) ? (this.host.data as unknown[]) : [];
  }

  private categoryOf(datum: unknown): string {
    return String(readPath(datum, this.host.categoryKey));
  }

  private rowOf(category: string): number {
    return this.rows().findIndex((d) => this.categoryOf(d) === category);
  }

  private seriesIndex(series: string | number | undefined): number {
    if (typeof series === 'number') return series;
    return Math.max(0, this.host.seriesNames.indexOf(series ?? ''));
  }

  valueOf(target: Target): number {
    const datum = this.rows()[this.rowOf(target.category)];
    return Number(readPath(datum, this.host.seriesKeys[target.series]!)) || 0;
  }

  canEdit(target: Target): boolean {
    const datum = this.rows()[this.rowOf(target.category)];
    return (
      this.enabled &&
      datum !== undefined &&
      typeof this.host.seriesKeys[target.series] !== 'function' &&
      this.host.seriesEditable[target.series] !== false &&
      this.options.editable?.(datum, this.host.seriesNames[target.series]!) !==
        false
    );
  }

  private context(target: Target, value: number): WarBarChartEditContext {
    return {
      category: target.category,
      series: this.host.seriesNames[target.series]!,
      datum: this.rows()[this.rowOf(target.category)],
      value,
      previous: this.valueOf(target),
    };
  }

  private say(key: keyof typeof templates, values: object = {}): void {
    if (this.options.announcements === false) return;
    const text = this.options.announcementTemplates?.[key] ?? templates[key];
    this.host.announce(
      text.replace(
        /\{(\w+)\}/g,
        (_, name: string) =>
          `${(values as Record<string, string | number>)[name] ?? ''}`,
      ),
    );
  }

  /** Applies bounds, targets, step and precision to a raw value. */
  constrain(target: Target, raw: number, snap = true): number {
    const options = this.options;
    const context = this.context(target, raw);
    let value = raw;
    if (snap) {
      const { geometry } = this.host;
      const targets = [
        ...(options.snapTargets ?? []),
        ...(options.snapToGridlines ? geometry.ticks : []),
      ];
      const hit = magnet(
        value,
        targets,
        geometry.scale,
        options.snapThreshold ?? 8,
      );
      if (hit !== undefined) {
        value = hit;
        this.host.emit('snapped', { ...context, value });
      } else value = toStep(value, options.step);
    }
    const { min, max } = limitsOf(options, context.datum, context.series);
    const clamped = Math.min(max, Math.max(min, value));
    if (clamped !== value)
      this.host.emit('value-clamped', { ...context, value: clamped });
    return round(clamped, options.precision);
  }

  begin(category: string, series?: string | number): boolean {
    const target = { category, series: this.seriesIndex(series) };
    if (!this.canEdit(target)) return false;
    const previous = this.valueOf(target);
    this.draft = { ...target, value: previous, previous };
    this.message = '';
    this.host.emit('edit-start', this.context(target, previous));
    this.host.requestUpdate();
    return true;
  }

  move(value: number, snap = true): void {
    if (!this.draft) return;
    this.draft.value = this.constrain(this.draft, value, snap);
    this.host.emit('edit-move', this.context(this.draft, this.draft.value));
    this.host.requestUpdate();
  }

  cancel(): void {
    if (!this.draft) return;
    this.host.emit(
      'edit-cancel',
      this.context(this.draft, this.draft.previous),
    );
    this.draft = undefined;
    this.typing = false;
    this.expand = undefined;
    this.say('cancel');
    this.host.requestUpdate();
  }

  async commit(
    value = this.draft?.value,
    options: WarBarChartEditOptions = {},
  ): Promise<boolean> {
    const draft = this.draft;
    if (!draft || value === undefined) return false;
    this.draft = undefined;
    this.typing = false;
    this.expand = undefined;
    this.host.requestUpdate();
    return this.apply(draft, value, options);
  }

  async setValue(
    category: string,
    series: string | number | undefined,
    value: number,
    options: WarBarChartEditOptions = {},
  ): Promise<boolean> {
    const target = { category, series: this.seriesIndex(series) };
    if (!this.canEdit(target)) return false;
    return this.apply(target, this.constrain(target, value, false), options);
  }

  private async verdict(
    context: WarBarChartEditContext,
  ): Promise<WarBarChartValidation> {
    const result = this.options.validate!(context);
    if (!(result instanceof Promise)) return result;
    const id = `${context.category}|${context.series}`;
    this.pending.add(id);
    this.host.emit('edit-pending', context);
    this.host.requestUpdate();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        result,
        new Promise<WarBarChartValidation>((resolve) => {
          timer = setTimeout(
            () => resolve({ reject: true, message: 'Validation timed out' }),
            this.options.validationTimeout ?? 10_000,
          );
        }),
      ]);
    } catch (error) {
      return { reject: true, message: String(error) };
    } finally {
      clearTimeout(timer);
      this.pending.delete(id);
      this.host.requestUpdate();
    }
  }

  private async apply(
    target: Target,
    value: number,
    options: WarBarChartEditOptions,
  ): Promise<boolean> {
    let context = this.context(target, value);
    if (this.options.validate && options.validate !== false) {
      // A synchronous verdict is applied before any await.
      let verdict: WarBarChartValidation | Promise<WarBarChartValidation> =
        this.verdict(context);
      verdict = await verdict;
      if (
        verdict === false ||
        (typeof verdict === 'object' && verdict?.reject)
      ) {
        this.message =
          (typeof verdict === 'object' && verdict.message) || 'Not allowed';
        this.host.emit('edit-rejected', { ...context, message: this.message });
        this.say('reject', { message: this.message });
        this.host.requestUpdate();
        return false;
      }
      if (typeof verdict === 'number') context = { ...context, value: verdict };
    }
    const changes = this.spread(target, context.value);
    let next = this.rows();
    for (const change of changes) next = this.write(next, change);
    this.host.emit('edit-commit', { ...context, changes });
    this.push(next, changes, options.recordHistory !== false);
    this.say('commit', {
      ...context,
      value: this.host.format(context.value),
    });
    return true;
  }

  /** Every bar a change touches: stack neighbours and selected bars. */
  private spread(target: Target, value: number): WarBarChartChange[] {
    const options = this.options;
    const names = this.host.seriesNames;
    const previous = this.valueOf(target);
    const change = (t: Target, to: number): WarBarChartChange => ({
      category: t.category,
      series: names[t.series]!,
      previous: this.valueOf(t),
      value: to,
    });
    const mode = options.stackTotalLock
      ? options.stackEditMode === 'neighbor'
        ? 'neighbor'
        : 'redistribute'
      : (options.stackEditMode ?? 'grow');
    if (this.host.geometry.stacked && names.length > 1) {
      const values = names.map((_, series) =>
        this.valueOf({ category: target.category, series }),
      );
      return editStack(
        values,
        target.series,
        value,
        mode,
        options.segmentMin ?? 0,
      ).flatMap((to, series) =>
        to === values[series]
          ? []
          : [change({ category: target.category, series }, to)],
      );
    }
    const key = `${target.category}|${names[target.series]}`;
    const selected = this.host.selectedKeys;
    const others =
      selected.includes(key) && selected.length > 1
        ? selected
            .filter((k) => k !== key)
            .map((k) => {
              const [category = '', series = ''] = k.split('|');
              return { category, series: names.indexOf(series) };
            })
            .filter((t) => t.series >= 0 && this.canEdit(t))
        : [];
    return [
      change(target, value),
      ...others.map((t) =>
        change(
          t,
          this.constrain(
            t,
            bulkValue(
              this.valueOf(t),
              previous,
              value,
              options.bulkEditMode ?? 'delta',
            ),
            false,
          ),
        ),
      ),
    ];
  }

  private write(rows: unknown[], change: WarBarChartChange): unknown[] {
    const path = String(
      this.host.seriesKeys[this.seriesIndex(change.series)],
    ).split('.');
    const set = (node: unknown, depth: number): unknown => ({
      ...(node as object),
      [path[depth]!]:
        depth === path.length - 1
          ? change.value
          : set((node as Record<string, unknown>)[path[depth]!], depth + 1),
    });
    return rows.map((row) =>
      this.categoryOf(row) === change.category ? set(row, 0) : row,
    );
  }

  private push(
    next: unknown[],
    changes: WarBarChartChange[],
    record: boolean,
  ): void {
    if (this.options.trackChanges)
      for (const c of changes) {
        const id = `${c.category}|${c.series}`;
        if (!this.original.has(id)) this.original.set(id, c.previous);
      }
    if (record && this.options.history !== false && !this.group) {
      this.past.push(this.rows());
      this.past.splice(
        0,
        this.past.length - (this.options.historyLimit ?? 100),
      );
      this.future = [];
    }
    const controlled = this.options.dataMode === 'controlled';
    if (!controlled) this.host.data = next;
    this.host.emit('data-change', { data: next, changes, controlled });
    this.historyChanged();
    this.checkDirty(next);
  }

  private historyChanged(): void {
    this.host.emit('history-change', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
      size: this.past.length,
    });
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  private travel(from: unknown[][], to: unknown[][]): boolean {
    const data = from.pop();
    if (!data) return false;
    to.push(this.rows());
    this.host.data = data;
    this.host.emit('data-change', { data, changes: [], controlled: false });
    this.historyChanged();
    this.checkDirty(data);
    return true;
  }

  undo(): boolean {
    const done = this.travel(this.past, this.future);
    if (done) this.say('undo');
    return done;
  }
  redo(): boolean {
    const done = this.travel(this.future, this.past);
    if (done) this.say('redo');
    return done;
  }

  beginTransaction(): void {
    this.group ??= this.rows();
  }
  endTransaction(): void {
    const start = this.group;
    this.group = undefined;
    if (!start || start === this.host.data) return;
    this.past.push(start);
    this.future = [];
    this.historyChanged();
  }
  async transaction(run: () => unknown): Promise<void> {
    this.beginTransaction();
    try {
      await run();
    } finally {
      this.endTransaction();
    }
  }

  changes(): WarBarChartChange[] {
    return [...this.original].flatMap(([id, previous]) => {
      const [category = '', series = ''] = id.split('|');
      const value = this.valueOf({
        category,
        series: this.seriesIndex(series),
      });
      return value === previous ? [] : [{ category, series, previous, value }];
    });
  }

  private checkDirty(data: unknown[]): void {
    if (!this.options.trackChanges) return;
    const dirty = [...this.original].some(([id, before]) => {
      const [category = '', series = ''] = id.split('|');
      const row = data.find((d) => this.categoryOf(d) === category);
      return (
        Number(
          readPath(row, this.host.seriesKeys[this.seriesIndex(series)]!),
        ) !== before
      );
    });
    if (dirty === this.dirty) return;
    this.dirty = dirty;
    this.host.emit('dirty-change', { dirty });
  }

  get isDirty(): boolean {
    return this.changes().length > 0;
  }

  revert(): void {
    let next = this.rows();
    const back = this.changes().map((c) => ({ ...c, value: c.previous }));
    for (const change of back) next = this.write(next, change);
    this.push(next, back, true);
  }

  acceptChanges(): void {
    this.original.clear();
    this.dirty = false;
    this.host.emit('dirty-change', { dirty: false });
    this.host.requestUpdate();
  }

  private invert(pixel: number): number {
    const { scale, low, high } = this.host.geometry;
    const a = scale(low);
    return low + ((pixel - a) / (scale(high) - a || 1)) * (high - low);
  }

  /** Follows the pointer from a handle until it is released. */
  drag(shape: BarShape, category: string, start: PointerEvent): void {
    const target = { category, series: shape.series };
    if (!this.canEdit(target)) return;
    const options = this.options;
    const box = (start.target as Element)
      .closest('svg')!
      .getBoundingClientRect();
    let active = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const activate = () => {
      active = this.begin(category, shape.series);
    };
    const wait =
      options.touchActivation === 'longPress' && start.pointerType === 'touch';
    if (wait) timer = setTimeout(activate, options.longPressDelay ?? 400);
    else {
      start.preventDefault();
      activate();
    }
    const move = (event: PointerEvent) => {
      if (!active) {
        // Moving before the long press ends means the page is scrolling.
        if (Math.abs(event.clientY - start.clientY) > 10) stop();
        return;
      }
      const { horizontal, stacked, low, high } = this.host.geometry;
      const pixel = horizontal
        ? event.clientX - box.left
        : event.clientY - box.top;
      let value = this.invert(pixel);
      if (stacked) {
        // The value of a segment is measured from where it starts.
        const base = this.invert(horizontal ? shape.x : shape.y + shape.height);
        value -= base;
      }
      const mode = options.dragAxisMode ?? 'fixed';
      if (mode === 'fixed') value = Math.min(high, Math.max(low, value));
      else if (mode === 'expandLive') this.grow(value);
      const modifier = options.snapModifierKey ?? 'alt';
      this.move(value, !event[`${modifier}Key`]);
    };
    const stop = () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', escape);
    };
    const up = () => {
      stop();
      const draft = this.draft;
      if (!draft) return;
      if (draft.value === draft.previous) this.cancel();
      else void this.commit();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      stop();
      this.cancel();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', escape);
  }

  private grow(value: number): void {
    const { low, high } = this.host.geometry;
    const step = this.options.axisExpandStep ?? (high - low) / 5;
    if (value <= high && value >= low) return;
    this.expand = {
      min: value < low ? Math.floor(value / step) * step : low,
      max: value > high ? Math.ceil(value / step) * step : high,
    };
  }

  openEditor(category: string, series: number, from: 'enter' | 'dblclick') {
    const trigger = this.options.inlineEditorTrigger ?? 'both';
    if (!this.options.inlineEditor) return false;
    if (trigger !== 'both' && trigger !== from) return false;
    if (!this.begin(category, series)) return false;
    this.typing = true;
    void this.host.updateComplete.then(() =>
      this.host.renderRoot
        .querySelector<HTMLInputElement>('.value-editor')
        ?.select(),
    );
    return true;
  }

  private async type(text: string): Promise<void> {
    const value = (this.options.parseValue ?? Number)(text);
    if (!this.draft || !text.trim() || !Number.isFinite(value)) {
      this.cancel();
      return;
    }
    await this.commit(this.constrain(this.draft, value, false));
  }

  /** Keys of a focused bar. Returns true when the key was used. */
  barKey(event: KeyboardEvent, category: string, series: number): boolean {
    const target = { category, series };
    if (!this.canEdit(target) || this.options.keyboard === false) return false;
    if (event.key === 'Enter')
      return this.openEditor(category, series, 'enter');
    const up = this.host.geometry.horizontal ? 'ArrowRight' : 'ArrowUp';
    const down = this.host.geometry.horizontal ? 'ArrowLeft' : 'ArrowDown';
    const options = this.options;
    const step = options.step ?? 1;
    const large = options.largeStep ?? step * 10;
    const { min, max } = limitsOf(
      options,
      this.rows()[this.rowOf(category)],
      this.host.seriesNames[series]!,
    );
    const now = this.valueOf(target);
    const value = {
      [up]: now + step,
      [down]: now - step,
      PageUp: now + large,
      PageDown: now - large,
      Home: Number.isFinite(min) ? min : undefined,
      End: Number.isFinite(max) ? max : undefined,
    }[event.key];
    if (value === undefined) return false;
    event.preventDefault();
    event.stopPropagation();
    const repeat = event.repeat && options.keyRepeatGrouping !== false;
    void this.setValue(category, series, value, { recordHistory: !repeat });
    return true;
  }

  /** Undo and redo shortcuts while the chart has focus. */
  shortcut(event: KeyboardEvent): boolean {
    if (!this.enabled || this.options.historyShortcuts === false) return false;
    if (!event.ctrlKey && !event.metaKey) return false;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return false;
    event.preventDefault();
    if (key === 'y' || event.shiftKey) this.redo();
    else this.undo();
    return true;
  }

  private categories(): string[] {
    return this.rows().map((d) => this.categoryOf(d));
  }

  /** Moves a category to a position, unless it or the slot is locked. */
  reorder(category: string, to: number, record = true): boolean {
    const names = this.categories();
    const from = names.indexOf(category);
    if (from < 0 || !this.options.reorderable) return false;
    const target = Math.max(0, Math.min(names.length - 1, to));
    if (target === from) return false;
    const locked = this.options.locked ?? [];
    const order = moved(names, from, target);
    const blocked =
      locked.some((name) => order.indexOf(name) !== names.indexOf(name)) ||
      this.options.canReorder?.(category, target) === false;
    if (blocked) {
      this.host.emit('reorder-rejected', { category, from, to: target });
      this.say('reject', { message: `${category} cannot move there` });
      return false;
    }
    const next = moved(this.rows(), from, target);
    this.host.emit('category-reorder', {
      category,
      from,
      to: target,
      order,
    });
    this.push(next, [], record);
    return true;
  }

  dragLabel(category: string, start: PointerEvent): void {
    if (!this.options.reorderable) return;
    if (this.options.locked?.includes(category)) return;
    start.preventDefault();
    const box = (start.target as Element)
      .closest('svg')!
      .getBoundingClientRect();
    const move = (event: PointerEvent) => {
      const { horizontal, bandStart, band, categories } = this.host.geometry;
      const along = horizontal
        ? event.clientY - box.top
        : event.clientX - box.left;
      this.insertion = Math.max(
        0,
        Math.min(
          categories.length - 1,
          Math.floor((along - bandStart(0)) / band),
        ),
      );
      this.host.requestUpdate();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (this.insertion >= 0) this.reorder(category, this.insertion);
      this.insertion = -1;
      this.host.requestUpdate();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  /** Space picks a category up, arrows move it, Space or Enter drop it. */
  labelKey(category: string, event: KeyboardEvent): void {
    if (this.options.keyboardReorder === false) return;
    const position = this.categories().indexOf(category);
    const values = { category, position: position + 1 };
    if (event.key === ' ' || (event.key === 'Enter' && this.picked)) {
      event.preventDefault();
      if (this.picked) {
        const start = this.picked.start;
        this.picked = undefined;
        if (start !== this.host.data) this.past.push(start);
        this.say('drop', values);
      } else if (!this.options.locked?.includes(category)) {
        this.picked = { category, start: this.rows() };
        this.say('pick', values);
      }
    } else if (event.key === 'Escape' && this.picked) {
      this.host.data = this.picked.start;
      this.picked = undefined;
      this.say('cancel');
    } else if (this.picked && event.key.startsWith('Arrow')) {
      event.preventDefault();
      const delta = /Right|Down/.test(event.key) ? 1 : -1;
      if (this.reorder(category, position + delta, false))
        this.say('move', { category, position: position + delta + 1 });
    }
    event.stopPropagation();
    this.host.requestUpdate();
  }

  /** Handles, ghosts, drag label and insertion marker. */
  overlay() {
    if (!this.enabled && !this.options.reorderable) return nothing;
    const g = this.host.geometry;
    const options = this.options;
    const size = options.dragHandleSize ?? 12;
    const slop = options.touchHitSlop ?? 8;
    const { draft } = this;
    return svg`<g class="edit-layer">${g.shapes.map((shape) => {
      const category = g.categories[shape.category]!;
      const target = { category, series: shape.series };
      const editing =
        draft?.category === category && draft.series === shape.series
          ? draft
          : undefined;
      const x = g.horizontal
        ? shape.value < 0
          ? shape.x
          : shape.x + shape.width
        : shape.x + shape.width / 2;
      const y = g.horizontal
        ? shape.y + shape.height / 2
        : shape.value < 0
          ? shape.y + shape.height
          : shape.y;
      const original = this.original.get(
        `${category}|${this.host.seriesNames[shape.series]}`,
      );
      const at = g.scale(editing?.value ?? original ?? 0);
      const ghost = () => svg`<line class="ghost"
        x1=${g.horizontal ? at : shape.x} x2=${g.horizontal ? at : shape.x + shape.width}
        y1=${g.horizontal ? shape.y : at} y2=${g.horizontal ? shape.y + shape.height : at}></line>`;
      return svg`${
        options.showOriginalGhost && original !== undefined && !editing
          ? ghost()
          : nothing
      }${editing ? ghost() : nothing}${
        this.canEdit(target) && options.dragHandle !== false
          ? svg`<g class="handle ${editing ? 'active' : ''} ${g.horizontal ? 'sideways' : ''}"
              data-category=${category} data-series=${shape.series}
              transform="translate(${x} ${y})"
              @pointerdown=${(e: PointerEvent) => this.drag(shape, category, e)}>
              <rect class="handle-hit" x=${-size / 2 - slop} y=${-size / 2 - slop}
                width=${size + slop * 2} height=${size + slop * 2}></rect>
              ${
                options.handlePath
                  ? svg`<path class="handle-mark" d=${options.handlePath}></path>`
                  : svg`<rect class="handle-mark" x=${-size / 2} y=${-size / 4}
                      width=${size} height=${size / 2} rx="2"></rect>`
              }
            </g>`
          : nothing
      }${
        editing && options.dragTooltip !== false
          ? svg`<text class="drag-value" text-anchor="middle" x=${g.horizontal ? at : x} y=${(g.horizontal ? y : at) - 8}>${
              options.dragTooltipFormatter?.(
                this.context(target, editing.value),
              ) ?? this.host.format(editing.value)
            }</text>`
          : nothing
      }`;
    })}${
      this.insertion >= 0
        ? svg`<rect class="insertion"
            x=${g.horizontal ? g.plot.x : g.bandStart(this.insertion)}
            y=${g.horizontal ? g.bandStart(this.insertion) : g.plot.y}
            width=${g.horizontal ? g.plot.width : g.band}
            height=${g.horizontal ? g.band : g.plot.height}></rect>`
        : nothing
    }</g>`;
  }

  below() {
    return html`${
      this.typing && this.draft
        ? html`<input
            class="value-editor"
            inputmode="decimal"
            aria-label="Value of ${this.draft.category}"
            .value=${String(this.draft.previous)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Enter')
                void this.type((e.target as HTMLInputElement).value);
              if (e.key === 'Escape') this.cancel();
            }}
          />`
        : nothing
    }
    ${
      this.message
        ? html`<p class="validation" role="alert">${this.message}</p>`
        : nothing
    }`;
  }
}
