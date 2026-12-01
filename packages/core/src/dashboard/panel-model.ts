/**
 * Panel definitions, identity and lookup (DASH-A02-F01, F02, F03).
 *
 * Framework-free and DOM-free. Declarative markup (see `panel-markup.ts`) and
 * the programmatic `panels` option are normalized into the same
 * `NormalizedPanel` shape, so equivalent input gives identical output.
 *
 * Panel definition fields (all optional on input):
 *   id     string. A number is coerced with a warning. Missing, empty or any
 *          other value gets a generated id `panel-N` (smallest free N) and a
 *          warning. Ids are compared case-sensitively.
 *   x, y   integer grid position (markup attributes `col`, `row`). Default 0.
 *          Negative values become 0. x is clamped to `columns - w`.
 *   w, h   integer size (markup attributes `width`, `height`). Default 1.
 *          w is clamped to 1..columns, h to at least 1.
 *   title  header text. Defaults to the id.
 * A non-finite or non-numeric geometry value falls back to its default and
 * logs one warning per field. Fractions are truncated.
 *
 * Normalization never mutates its input; frozen arrays are fine.
 *
 * Precedence rule. When both markup children and the `panels` option are
 * supplied, the option wins and a warning is logged (`resolvePanelSource`).
 *
 * Id-based diffing. `setPanels` compares the new normalized list with the
 * current one by id. `added`, `removed` and `kept` are id lists; `updated` is
 * the subset of `kept` whose normalized fields changed. Hosts must reuse the
 * DOM and content state of every kept id, so a geometry-only change never
 * remounts content.
 *
 * Duplicate ids (`duplicateIdStrategy`). The requested id already exists:
 *   'error'   (default) the new panel is rejected; the list is unchanged.
 *   'rename'  the new panel gets the id `<id>-2`; the number increases until
 *             the id is unique.
 *   'replace' the existing panel is replaced in place.
 * `panelIdConflict` fires exactly once per conflict with
 * `{ id, strategy, resolvedId }`. `resolvedId` is the final id, or `null`
 * when the panel was rejected.
 */

export const duplicateIdStrategies = ['error', 'rename', 'replace'] as const;
export type DuplicateIdStrategy = (typeof duplicateIdStrategies)[number];

export type PanelWarn = (message: string) => void;

export interface PanelDefinition {
  id?: string | number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  title?: string;
}

export interface NormalizedPanel {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
}

export interface PanelsChange {
  added: string[];
  removed: string[];
  kept: string[];
  updated: string[];
}

export interface PanelIdConflict {
  id: string;
  strategy: DuplicateIdStrategy;
  resolvedId: string | null;
}

export type PanelOutcome =
  | { status: 'added' | 'renamed' | 'replaced'; id: string }
  | { status: 'rejected'; id: string };

export interface PanelModelEvents {
  panelIdConflict: PanelIdConflict;
  panelsChange: PanelsChange & { count: number };
}

export interface PanelModelOptions {
  /** Default 12. */
  columns?: number;
  /** Default 'error'. */
  duplicateIdStrategy?: DuplicateIdStrategy;
  /** Default console.warn. */
  warn?: PanelWarn;
}

export interface PanelModel {
  /** Replaces the panel set. Null entries are skipped with a warning. */
  setPanels(
    definitions: readonly (PanelDefinition | null | undefined)[],
  ): PanelsChange;
  /** Adds one panel, applying the duplicate id strategy. */
  addPanel(definition: PanelDefinition): PanelOutcome;
  getPanels(): NormalizedPanel[];
  getPanel(id: string): NormalizedPanel | null;
  hasPanel(id: string): boolean;
  on<E extends keyof PanelModelEvents>(
    event: E,
    listener: (payload: PanelModelEvents[E]) => void,
  ): () => void;
}

const warnToConsole: PanelWarn = (message) => console.warn(message);

function toInt(
  value: unknown,
  fallback: number,
  name: string,
  id: string,
  warn: PanelWarn,
): number {
  if (value === undefined) return fallback;
  if (typeof value === 'number' && Number.isFinite(value))
    return Math.trunc(value);
  warn(
    `Panel "${id}": "${name}" must be a finite number; the default ${fallback} is used.`,
  );
  return fallback;
}

function sameFields(a: NormalizedPanel, b: NormalizedPanel): boolean {
  return (
    a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h && a.title === b.title
  );
}

/** Chooses between markup panels and the `panels` option. The option wins. */
export function resolvePanelSource<T>(
  declared: readonly T[],
  option: readonly T[] | undefined,
  warn: PanelWarn = warnToConsole,
): readonly T[] {
  if (option === undefined) return declared;
  if (declared.length > 0)
    warn(
      'Both <war-dashboard-panel> children and the panels option were supplied; the panels option wins.',
    );
  return option;
}

/** Reading and focus order: (y, x, declaration index). */
export function panelReadingOrder<T extends { x: number; y: number }>(
  panels: readonly T[],
): T[] {
  return panels
    .map((panel, index) => ({ panel, index }))
    .sort(
      (a, b) =>
        a.panel.y - b.panel.y || a.panel.x - b.panel.x || a.index - b.index,
    )
    .map((entry) => entry.panel);
}

/** CSS attribute selector for a panel id, safe for any characters. */
export function panelIdSelector(id: string): string {
  const escaped = id
    .replace(/["\\]/g, '\\$&')
    .replace(/[\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `);
  return `[data-panel-id="${escaped}"]`;
}

export function createPanelModel(options: PanelModelOptions = {}): PanelModel {
  const {
    columns = 12,
    duplicateIdStrategy = 'error',
    warn = warnToConsole,
  } = options;
  if (!Number.isSafeInteger(columns) || columns < 1)
    throw new RangeError('columns must be a positive integer');
  if (!duplicateIdStrategies.includes(duplicateIdStrategy))
    throw new RangeError(
      `Unknown duplicateIdStrategy: ${String(duplicateIdStrategy)}`,
    );

  let panels: NormalizedPanel[] = [];
  const listeners: {
    [E in keyof PanelModelEvents]: Set<(payload: PanelModelEvents[E]) => void>;
  } = { panelIdConflict: new Set(), panelsChange: new Set() };

  function emit<E extends keyof PanelModelEvents>(
    event: E,
    payload: PanelModelEvents[E],
  ): void {
    for (const listener of [...listeners[event]]) listener(payload);
  }

  function requestedId(raw: unknown, list: readonly NormalizedPanel[]): string {
    if (typeof raw === 'string' && raw !== '') return raw;
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      warn(`Panel id ${raw} is a number; it was coerced to a string.`);
      return String(raw);
    }
    let n = 1;
    while (list.some((p) => p.id === `panel-${n}`)) n += 1;
    const id = `panel-${n}`;
    warn(`A panel without a valid id received the generated id "${id}".`);
    return id;
  }

  function draft(def: PanelDefinition, id: string): NormalizedPanel {
    const w = Math.min(Math.max(toInt(def.w, 1, 'w', id, warn), 1), columns);
    return {
      id,
      x: Math.min(Math.max(toInt(def.x, 0, 'x', id, warn), 0), columns - w),
      y: Math.max(toInt(def.y, 0, 'y', id, warn), 0),
      w,
      h: Math.max(toInt(def.h, 1, 'h', id, warn), 1),
      title:
        typeof def.title === 'string' && def.title !== '' ? def.title : id,
    };
  }

  function insert(list: NormalizedPanel[], def: PanelDefinition): PanelOutcome {
    const id = requestedId(def.id, list);
    const index = list.findIndex((p) => p.id === id);
    if (index < 0) {
      list.push(draft(def, id));
      return { status: 'added', id };
    }
    if (duplicateIdStrategy === 'replace') {
      list[index] = draft(def, id);
      emit('panelIdConflict', { id, strategy: 'replace', resolvedId: id });
      return { status: 'replaced', id };
    }
    if (duplicateIdStrategy === 'rename') {
      let n = 2;
      while (list.some((p) => p.id === `${id}-${n}`)) n += 1;
      const resolvedId = `${id}-${n}`;
      list.push(draft(def, resolvedId));
      emit('panelIdConflict', { id, strategy: 'rename', resolvedId });
      return { status: 'renamed', id: resolvedId };
    }
    emit('panelIdConflict', { id, strategy: 'error', resolvedId: null });
    return { status: 'rejected', id };
  }

  function commit(next: NormalizedPanel[]): PanelsChange {
    const before = new Map(panels.map((p) => [p.id, p]));
    const after = new Set(next.map((p) => p.id));
    const change: PanelsChange = {
      added: next.filter((p) => !before.has(p.id)).map((p) => p.id),
      removed: panels.filter((p) => !after.has(p.id)).map((p) => p.id),
      kept: next.filter((p) => before.has(p.id)).map((p) => p.id),
      updated: next
        .filter((p) => {
          const old = before.get(p.id);
          return old !== undefined && !sameFields(old, p);
        })
        .map((p) => p.id),
    };
    panels = next;
    emit('panelsChange', { ...change, count: next.length });
    return change;
  }

  return {
    setPanels(definitions) {
      const next: NormalizedPanel[] = [];
      definitions.forEach((def, index) => {
        if (def === null || def === undefined || typeof def !== 'object') {
          warn(
            `Panel definition at index ${index} is not an object and was skipped.`,
          );
          return;
        }
        insert(next, def);
      });
      return commit(next);
    },
    addPanel(definition) {
      if (
        definition === null ||
        definition === undefined ||
        typeof definition !== 'object'
      ) {
        warn('Panel definition is not an object and was skipped.');
        return { status: 'rejected', id: '' };
      }
      const next = panels.map((p) => ({ ...p }));
      const outcome = insert(next, definition);
      if (outcome.status !== 'rejected') commit(next);
      return outcome;
    },
    getPanels: () => panels.map((p) => ({ ...p })),
    getPanel(id) {
      const found = panels.find((p) => p.id === id);
      return found ? { ...found } : null;
    },
    hasPanel: (id) => typeof id === 'string' && panels.some((p) => p.id === id),
    on(event, listener) {
      listeners[event].add(listener);
      return () => {
        listeners[event].delete(listener);
      };
    },
  };
}