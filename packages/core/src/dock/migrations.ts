/**
 * Migration hooks between layout versions (DOCK-A01-F17, issue #288).
 *
 * Framework-free and DOM-free. A snapshot carries an integer `version`. A
 * migration registered for `fromVersion` N upgrades a snapshot from version N
 * to N + 1. `migrateLayout` runs the needed migrations in ascending order on a
 * copy, validates the result and only then returns it, so a failure never
 * leaves partial state. The input snapshot is never mutated.
 *
 * Migration contract: a function receives the working copy and a
 * `MigrationContext`. It may mutate the copy in place and return nothing, or
 * return a replacement layout. Context helpers act on the copy that was passed
 * to the function.
 */
import { DockLayoutError, getPanes, type DockNode } from './document-area.js';
import { normalizeLayout, type DockLayout } from './layout.js';

export class MigrationError extends Error {
  override name = 'MigrationError';
  /** Version of the failing step, when the error belongs to one. */
  readonly fromVersion: number | undefined;
  constructor(message: string, fromVersion?: number) {
    super(message);
    this.fromVersion = fromVersion;
  }
}

export interface MigrationContext {
  /** Renames a pane and updates activePaneId. Returns false if not found. */
  renamePane(oldId: string, newId: string): boolean;
  /** Removes a pane and fixes activePaneId. Returns false if not found. */
  removePane(id: string): boolean;
  /** Replaces `contentKey` on all matching panes. Returns the count. */
  replaceContentKey(oldKey: string, newKey: string): number;
  /** Adds a message to the migration log. */
  log(message: string): void;
}

export type MigrationFn = (
  layout: DockLayout,
  context: MigrationContext,
) => DockLayout | void;

export interface MigrationLogEntry {
  fromVersion: number;
  toVersion: number;
  message: string;
}

export interface MigrationResult {
  layout: DockLayout;
  fromVersion: number;
  toVersion: number;
  /** False when the snapshot was already at the current version. */
  migrated: boolean;
  log: MigrationLogEntry[];
}

export interface MigratedEvent extends MigrationResult {}

export interface LayoutMigratorOptions {
  currentVersion: number;
  /** Map of fromVersion to migration function. */
  migrations?: Readonly<Record<number, MigrationFn>>;
}

export interface LayoutMigrator {
  /** Registers the migration from `fromVersion` to `fromVersion + 1`. */
  registerMigration(fromVersion: number, fn: MigrationFn): void;
  /**
   * Migrates a snapshot to the current version. With `dryRun` the result is
   * computed the same way but the `migrated` event is not emitted.
   */
  migrateLayout(snapshot: DockLayout, options?: { dryRun?: boolean }): MigrationResult;
  on(type: 'migrated', listener: (event: MigratedEvent) => void): () => void;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function createContext(
  layout: DockLayout,
  push: (message: string) => void,
): MigrationContext {
  const groups = (): DockNode[] => {
    const out: DockNode[] = [];
    const visit = (node: DockNode): void => {
      if (Array.isArray(node.panes)) out.push(node);
      node.children?.forEach(visit);
    };
    visit(layout.root);
    return out;
  };
  const holderOf = (id: string) =>
    groups().find((g) => g.panes?.some((p) => p.id === id));

  return {
    renamePane(oldId, newId) {
      const holder = holderOf(oldId);
      if (!holder) {
        push(`renamePane: pane "${oldId}" not found.`);
        return false;
      }
      if (oldId === newId) return true;
      if (holderOf(newId)) {
        throw new MigrationError(`renamePane: pane id "${newId}" already exists.`);
      }
      const pane = holder.panes?.find((p) => p.id === oldId);
      if (pane) pane.id = newId;
      if (holder.activePaneId === oldId) holder.activePaneId = newId;
      push(`Renamed pane "${oldId}" to "${newId}".`);
      return true;
    },

    removePane(id) {
      const holder = holderOf(id);
      const panes = holder?.panes;
      if (!holder || !panes) {
        push(`removePane: pane "${id}" not found.`);
        return false;
      }
      const index = panes.findIndex((p) => p.id === id);
      const rest = panes.filter((p) => p.id !== id);
      if (holder.activePaneId === id) {
        holder.activePaneId = (rest[index] ?? rest[index - 1])?.id ?? null;
      }
      holder.panes = rest;
      push(`Removed pane "${id}".`);
      return true;
    },

    replaceContentKey(oldKey, newKey) {
      let count = 0;
      for (const group of groups()) {
        for (const pane of group.panes ?? []) {
          if (pane.contentKey === oldKey) {
            pane.contentKey = newKey;
            count++;
          }
        }
      }
      push(`Replaced content key "${oldKey}" with "${newKey}" on ${count} pane(s).`);
      return count;
    },

    log: push,
  };
}

function assertValid(layout: DockLayout): void {
  const { warnings } = normalizeLayout(layout);
  const bad = warnings.find(
    (w) => w.code === 'duplicate-pane' || w.code === 'invalid-active-pane',
  );
  if (bad) throw new DockLayoutError(bad.message);
  const seen = new Set<string>();
  for (const pane of getPanes(layout.root)) {
    if (seen.has(pane.id)) {
      throw new DockLayoutError(`Pane id "${pane.id}" is not unique.`);
    }
    seen.add(pane.id);
  }
}

export function createLayoutMigrator(options: LayoutMigratorOptions): LayoutMigrator {
  const current = options.currentVersion;
  if (!Number.isInteger(current)) {
    throw new MigrationError('currentVersion must be an integer.');
  }
  const migrations = new Map<number, MigrationFn>();
  const listeners = new Set<(event: MigratedEvent) => void>();

  const register = (fromVersion: number, fn: MigrationFn): void => {
    if (!Number.isInteger(fromVersion)) {
      throw new MigrationError('fromVersion must be an integer.');
    }
    if (migrations.has(fromVersion)) {
      throw new MigrationError(
        `A migration from version ${fromVersion} is already registered.`,
        fromVersion,
      );
    }
    migrations.set(fromVersion, fn);
  };
  for (const [key, fn] of Object.entries(options.migrations ?? {})) {
    register(Number(key), fn);
  }

  return {
    registerMigration: register,

    migrateLayout(snapshot, runOptions = {}) {
      if (typeof snapshot !== 'object' || snapshot === null) {
        throw new MigrationError('A snapshot must be an object.');
      }
      const from = snapshot.version;
      if (typeof from !== 'number' || !Number.isInteger(from)) {
        throw new MigrationError('Snapshot has no integer "version".');
      }
      if (from > current) {
        throw new MigrationError(
          `Snapshot version ${from} is newer than the current version ${current}.`,
        );
      }
      const log: MigrationLogEntry[] = [];
      if (from === current) {
        return { layout: clone(snapshot), fromVersion: from, toVersion: current, migrated: false, log };
      }

      const missing: number[] = [];
      for (let v = from; v < current; v++) if (!migrations.has(v)) missing.push(v);
      if (missing.length > 0) {
        throw new MigrationError(
          `Missing migration from version ${missing.join(', ')} (snapshot is at version ${from}, current is ${current}).`,
          missing[0],
        );
      }

      let working = clone(snapshot);
      for (let v = from; v < current; v++) {
        const fn = migrations.get(v);
        if (!fn) continue;
        try {
          const returned = fn(
            working,
            createContext(working, (message) =>
              log.push({ fromVersion: v, toVersion: v + 1, message }),
            ),
          );
          if (returned !== undefined) working = returned;
          working.version = v + 1;
        } catch (error) {
          throw new MigrationError(
            `Migration from version ${v} to ${v + 1} failed: ${messageOf(error)}`,
            v,
          );
        }
      }

      try {
        assertValid(working);
      } catch (error) {
        throw new MigrationError(
          `Migrated layout is invalid: ${messageOf(error)}`,
        );
      }

      const result: MigrationResult = {
        layout: working,
        fromVersion: from,
        toVersion: current,
        migrated: true,
        log,
      };
      if (!runOptions.dryRun) {
        for (const listener of [...listeners]) listener(result);
      }
      return result;
    },

    on(_type, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}