export interface Segment {
  readonly label: string;
  readonly start: number;
  readonly end: number;
}

export interface SegmentScale {
  readonly start: number;
  readonly end: number;
  readonly unit: number;
}

export interface CellSegmentEditorOptions {
  readonly segmentScale: SegmentScale;
  readonly allowOverlap?: boolean;
  readonly onSegmentChange?: (segments: readonly Segment[]) => void;
}

export interface CellSegmentEditor {
  readonly segments: () => readonly Segment[];
  add(segment: Segment): { ok: boolean; reason?: 'overlap' | 'invalid' };
  /** Drags an edge or the body. Returns false when the result would break the rules. */
  drag(index: number, part: 'start' | 'end' | 'body', to: number): boolean;
  remove(index: number): void;
}

export function createSegmentEditor(
  initial: readonly Segment[],
  options: CellSegmentEditorOptions,
): CellSegmentEditor {
  const { start, end, unit } = options.segmentScale;
  const snap = (v: number) =>
    Math.min(
      end,
      Math.max(start, start + Math.round((v - start) / unit) * unit),
    );
  let list: Segment[] = [];
  const sorted = (items: Segment[]) =>
    [...items].sort((a, b) => a.start - b.start || a.end - b.end);
  const overlaps = (items: readonly Segment[]) =>
    !options.allowOverlap &&
    items.some((s, i) => i > 0 && s.start < items[i - 1]!.end);
  const normal = (s: Segment): Segment => ({
    label: s.label,
    start: snap(s.start),
    end: snap(s.end),
  });
  const commit = (next: Segment[]) => {
    list = sorted(next);
    options.onSegmentChange?.(list);
  };
  list = sorted(initial.map(normal));
  return {
    segments: () => list,
    add(segment) {
      const s = normal(segment);
      if (s.end - s.start < unit) return { ok: false, reason: 'invalid' };
      const next = sorted([...list, s]);
      if (overlaps(next)) return { ok: false, reason: 'overlap' };
      commit(next);
      return { ok: true };
    },
    drag(index, part, to) {
      const s = list[index];
      if (!s) return false;
      const t = snap(to);
      let moved: Segment;
      if (part === 'start') moved = { ...s, start: Math.min(t, s.end - unit) };
      else if (part === 'end')
        moved = { ...s, end: Math.max(t, s.start + unit) };
      else {
        const len = s.end - s.start;
        const from = Math.min(Math.max(t, start), end - len);
        moved = { ...s, start: from, end: from + len };
      }
      const next = list.map((x, i) => (i === index ? moved : x));
      if (overlaps(sorted(next))) return false;
      commit(next);
      return true;
    },
    remove(index) {
      commit(list.filter((_, i) => i !== index));
    },
  };
}
