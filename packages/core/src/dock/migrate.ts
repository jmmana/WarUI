/** Migration hooks between schema versions (DOCK-A01-F17, #288). */
import type { DockLayout } from './layout.js';
import { allRoots, clone, visit } from './tree.js';

export interface MigrationContext {
  renamePane(from: string, to: string): void;
  removePane(id: string): void;
  replaceContentKey(from: string, to: string): void;
  log(message: string): void;
}

export type MigrationFn = (
  layout: DockLayout,
  ctx: MigrationContext,
) => DockLayout | void;

export interface DockMigrationResult {
  layout: DockLayout;
  from: number;
  to: number;
  log: string[];
}

export function createMigrator(initial: Record<number, MigrationFn> = {}) {
  const migrations = new Map(
    Object.entries(initial).map(([k, v]) => [Number(k), v]),
  );
  return {
    registerMigration(fromVersion: number, fn: MigrationFn): void {
      migrations.set(fromVersion, fn);
    },
    migrateLayout(
      snapshot: DockLayout & { schemaVersion?: number },
      targetVersion: number,
    ): DockMigrationResult {
      let layout: DockLayout & { schemaVersion?: number } = clone(snapshot);
      const from = layout.schemaVersion ?? 0;
      let version = from;
      const log: string[] = [];
      const each = (fn: (n: ReturnType<typeof allRoots>[number]) => void) =>
        allRoots(layout).forEach((r) => visit(r, fn));
      const ctx: MigrationContext = {
        renamePane: (a, b) =>
          each((n) =>
            n.panes?.forEach((p) => {
              if (p.id === a) p.id = b;
              if (n.activePaneId === a) n.activePaneId = b;
            }),
          ),
        removePane: (id) =>
          each((n) => {
            if (!n.panes?.some((p) => p.id === id)) return;
            n.panes = n.panes.filter((p) => p.id !== id);
            if (n.activePaneId === id) n.activePaneId = n.panes[0]?.id ?? null;
          }),
        replaceContentKey: (a, b) =>
          each((n) =>
            n.panes?.forEach((p) => {
              if (p['contentKey'] === a) p['contentKey'] = b;
            }),
          ),
        log: (m) => void log.push(m),
      };
      while (version < targetVersion) {
        const fn = migrations.get(version);
        if (!fn) throw new Error(`No migration from version ${version}`);
        const out = fn(layout, ctx);
        if (out) layout = out;
        version += 1;
        layout.schemaVersion = version;
      }
      return { layout, from, to: version, log };
    },
  };
}
