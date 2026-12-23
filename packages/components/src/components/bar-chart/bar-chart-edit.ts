/** Editing of bar values and category order, with history and validation. */
import type { Geometry } from './bar-chart-annotations.js';

import type {
  WarBarChartChange,
  WarBarChartEditContext,
  WarBarChartEditing,
} from './bar-chart-edit-types.js';

import { readPath, type BarShape } from './bar-chart-layout.js';

import {
  updateEditHistory,
  applyUndo,
  applyRedo,
  openTransaction,
  closeTransaction,
  applyTransaction,
  getEditChanges,
  applyRevert,
  applyAcceptedChanges,
} from './bar-chart-edit-history.js';

import {
  getEditCategories,
  applyReorder,
} from './bar-chart-edit-labels.js';

import { nothing } from 'lit';
import { renderEditBelow } from './bar-chart-edit-message.js';

import {
  applyEdit,
  applyChangeToRows,
  applyValueEdit,
  applyEditCommit,
} from './bar-chart-edit-commit.js';

import {
  openDraft,
  updateDraft,
  closeDraft,
  createEditContext,
} from './bar-chart-edit-draft.js';
import {
  syncEditBaseline,
  resolveSeriesIndex,
  resolveRowIndex,
} from './bar-chart-edit-rows.js';

type Accessor = string | number | ((datum: unknown) => unknown);
/** The lazy pointer and keyboard code, see `features/editing.ts`. */
type EditingParts = typeof import('./features/editing.js');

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
  /** Undefined until the editing feature has loaded. */
  parts: () => EditingParts | undefined;
}

export interface Target {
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
  past: unknown[][] = [];
  future: unknown[][] = [];
  group: unknown[] | undefined;
  original = new Map<string, number>();
  dirty = false;
  seeded = false;

  constructor(readonly host: EditHost) {}

  get options(): WarBarChartEditing {
    return this.host.options ?? {};
  }

  get enabled(): boolean {
    return Boolean(this.options.enabled);
  }

  seed(): void {
    return syncEditBaseline(this);
  }

  rows(): unknown[] {
    return Array.isArray(this.host.data) ? (this.host.data as unknown[]) : [];
  }

  rowOf(category: string): number {
    return resolveRowIndex(this, category);
  }

  seriesIndex(series: string | number | undefined): number {
    return resolveSeriesIndex(this, series);
  }

  valueOf(target: Target): number {
    const datum = this.rows()[this.rowOf(target.category)];
    return Number(readPath(datum, this.host.seriesKeys[target.series]!)) || 0;
  }

  context(target: Target, value: number): WarBarChartEditContext {
    return createEditContext(this, target, value);
  }

  say(key: keyof typeof templates, values: object = {}): void {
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

  begin(category: string, series?: string | number): boolean {
    return openDraft(this, category, series);
  }

  move(value: number, snap = true): void {
    return updateDraft(this, value, snap);
  }

  cancel(): void {
    return closeDraft(this);
  }

  async commit(
    value = this.draft?.value,
    options: WarBarChartEditOptions = {},
  ): Promise<boolean> {
    return applyEditCommit(this, value, options);
  }

  async setValue(
    category: string,
    series: string | number | undefined,
    value: number,
    options: WarBarChartEditOptions = {},
  ): Promise<boolean> {
    return applyValueEdit(this, category, series, value, options);
  }

  async apply(
    target: Target,
    value: number,
    options: WarBarChartEditOptions,
  ): Promise<boolean> {
    return applyEdit(this, target, value, options);
  }

  write(rows: unknown[], change: WarBarChartChange): unknown[] {
    return applyChangeToRows(this, rows, change);
  }

  push(next: unknown[], changes: WarBarChartChange[], record: boolean): void {
    return updateEditHistory(this, next, changes, record);
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  undo(): boolean {
    return applyUndo(this);
  }
  redo(): boolean {
    return applyRedo(this);
  }

  beginTransaction(): void {
    return openTransaction(this);
  }
  endTransaction(): void {
    return closeTransaction(this);
  }
  async transaction(run: () => unknown): Promise<void> {
    return applyTransaction(this, run);
  }

  changes(): WarBarChartChange[] {
    return getEditChanges(this);
  }

  get isDirty(): boolean {
    return this.changes().length > 0;
  }

  revert(): void {
    return applyRevert(this);
  }

  acceptChanges(): void {
    return applyAcceptedChanges(this);
  }

  invert(pixel: number): number {
    return this.host.parts()?.computeValueFromPixel(this, pixel) ?? 0;
  }

  drag(shape: BarShape, category: string, start: PointerEvent): void {
    this.host.parts()?.handleBarDrag(this, shape, category, start);
  }

  openEditor(category: string, series: number, from: 'enter' | 'dblclick') {
    return this.host.parts()?.openValueEditor(this, category, series, from) ?? false;
  }

  async type(text: string): Promise<void> {
    return this.host.parts()?.applyTypedValue(this, text);
  }

  barKey(event: KeyboardEvent, category: string, series: number): boolean {
    return this.host.parts()?.handleBarKey(this, event, category, series) ?? false;
  }

  shortcut(event: KeyboardEvent): boolean {
    return this.host.parts()?.handleEditShortcut(this, event) ?? false;
  }

  categories(): string[] {
    return getEditCategories(this);
  }

  reorder(category: string, to: number, record = true): boolean {
    return applyReorder(this, category, to, record);
  }

  dragLabel(category: string, start: PointerEvent): void {
    this.host.parts()?.handleLabelDrag(this, category, start);
  }

  labelKey(category: string, event: KeyboardEvent): void {
    this.host.parts()?.handleLabelKey(this, category, event);
  }

  overlay() {
    return this.host.parts()?.renderEditOverlay(this) ?? nothing;
  }

  below() {
    return renderEditBelow(this);
  }
}
