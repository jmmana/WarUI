import {
  monthNames,
  dayPeriods,
  matchMeridiem,
  type MeridiemLabels,
} from './format.js';
import { DAY_MS, addUnits } from './period.js';
import { partsToWall, wallParts } from './zone.js';
import { type SegmentKind, type SegmentDef, segmentPattern, type SegmentEditorOptions, type SegmentValues, pad } from './segments-pattern.js';
import { getSegmentEditorHost } from './segments-host.js';
import { type, twoDigit, typePeriod, typeName, backspace } from './segments-typing.js';
import { stepSize, pageSize, toWall, step, seed, roll, outOfBounds } from './segments-stepping.js';
import { load, hour24, parts, partial, segmentText } from './segments-format.js';

/**
 * Headless editor for segment-based entry: it owns the raw value of each segment, the active
 * segment, the digit buffer and the keyboard rules. It never touches the DOM.
 */
export class SegmentEditor {
  readonly segments: SegmentDef[];
  values: SegmentValues = {};
  active = 0;
  private buffer = '';
  private letters = '';
  private options: SegmentEditorOptions;

  constructor(pattern: string, options: SegmentEditorOptions = {}) {
    this.segments = segmentPattern(pattern);
    this.options = options;
    this.active = this.editable()[0] ?? 0;
  }

  configure(options: SegmentEditorOptions): void {
    this.options = options;
  }

  editable(): number[] {
    return this.segments.flatMap((s, i) => (s.literal ? [] : [i]));
  }

  get activeSegment(): SegmentDef | undefined {
    return this.segments[this.active];
  }

  focus(index: number): boolean {
    if (this.segments[index]?.literal !== false) return false;
    this.active = index;
    this.buffer = '';
    this.letters = '';
    return true;
  }

  focusKind(kind: SegmentKind): boolean {
    const i = this.segments.findIndex((s) => s.kind === kind);
    return i >= 0 && this.focus(i);
  }

  move(direction: 1 | -1): boolean {
    const list = this.editable();
    const at = list.indexOf(this.active);
    const next = list[at + direction];
    if (next === undefined) return false;
    this.focus(next);
    return true;
  }

  get hasPeriod(): boolean {
    return this.segments.some((s) => s.kind === 'period');
  }

  get complete(): boolean {
    return this.editable().every((i) => this.has(this.segments[i]?.kind));
  }

  get empty(): boolean {
    return this.editable().every((i) => !this.has(this.segments[i]?.kind));
  }

  private has(kind: SegmentKind | undefined): boolean {
    return kind !== undefined && this.values[kind] !== undefined;
  }

  /** Loads the segments from a wall time (or empties them). */
  load(wall: number | null): void {
    return load(getSegmentEditorHost(this), wall);
  }

  /** The values as parts for the picker (hour is 24-hour; month name folds into month). */
  parts(): {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
    quarter?: number;
    week?: number;
    weekYear?: number;
  } {
    return parts(getSegmentEditorHost(this));
  }

  /** A readout like `{month: 3, day: 14, year: null}` for partial entry. */
  partial(): Record<string, number | null> {
    return partial(getSegmentEditorHost(this));
  }

  /** Display text of one segment, with a placeholder when empty. */
  segmentText(index: number): string {
    return segmentText(getSegmentEditorHost(this), index);
  }

  text(): string {
    return this.segments.map((_, i) => segmentText(getSegmentEditorHost(this), i)).join('');
  }

  // ---- typing -----------------------------------------------------------------------------

  /**
   * Types one character into the active segment. Returns what happened so the caller can
   * announce, advance focus and emit events.
   */
  type(char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    return type(getSegmentEditorHost(this), char);
  }

  /** Backspace: empties the active segment; on an empty one it moves to the previous. */
  backspace(): 'cleared' | 'moved' | 'none' {
    return backspace(getSegmentEditorHost(this));
  }

  clearAll(): void {
    this.values = {};
    this.buffer = '';
    this.letters = '';
    this.active = this.editable()[0] ?? 0;
  }

  pageSize(kind: SegmentKind): number {
    return pageSize(getSegmentEditorHost(this), kind);
  }

  /** Wall time of the complete values, or undefined. */
  toWall(): number | undefined {
    return toWall(getSegmentEditorHost(this));
  }

  /**
   * Steps the active segment by `direction` times its step (or its page step). Returns false when
   * nothing changed, for example when a bound stopped the step.
   */
  step(direction: 1 | -1, page = false): boolean {
    return step(getSegmentEditorHost(this), direction, page);
  }
}

export { type SegmentKind, type SegmentWrap, type SegmentDef, segmentPattern, type SegmentEditorOptions, type SegmentValues } from './segments-pattern.js';
