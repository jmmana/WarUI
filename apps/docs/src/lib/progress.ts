/**
 * Catalog progress computed at build time exactly like scripts/progress.mjs (which feeds the README table):
 * planned features come from docs/progress/planned.json, developed features are the example files in
 * src/examples/<folder>/ (fixture excluded), folder -> component name by the same mapping.
 */
import planned from '../../../../docs/progress/planned.json';
import { examples } from './examples.js';
import { componentNumber } from './numbering.js';

const FOLDER_NAME: Record<string, string> = {
  grid: 'WarGrid',
  button: 'WarButton',
  calendar: 'WarCalendar',
  dashboard: 'WarDashboardLayout',
  'date-time-picker': 'WarDateTimePicker',
  dock: 'WarDockManager',
  fab: 'WarFAB',
  kanban: 'WarKanbanBoard',
};
const pascal = (folder: string): string =>
  'War' +
  folder
    .split('-')
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join('');
const folderName = (folder: string): string =>
  FOLDER_NAME[folder] ?? pascal(folder);

const doneByName = new Map<string, number>();
const folderByName = new Map<string, string>();
for (const example of examples) {
  if (example.component === 'fixture') continue;
  const name = folderName(example.component);
  doneByName.set(name, (doneByName.get(name) ?? 0) + 1);
  folderByName.set(name, example.component);
}

export type CatalogStatus = 'available' | 'progress' | 'planned';
export interface ComponentProgress {
  name: string;
  family: string;
  epic: number | null;
  planned: number;
  done: number;
  pct: number;
  status: CatalogStatus;
  /** "001".."137", undefined when the registry has no entry. */
  number: string | undefined;
  /** Examples folder when the component has live examples. */
  folder: string | undefined;
}

export const progress: ComponentProgress[] = (
  planned as {
    component: string;
    family: string;
    epic: number | null;
    planned: number;
  }[]
).map((entry) => {
  const done = Math.min(doneByName.get(entry.component) ?? 0, entry.planned);
  const pct = entry.planned ? (done / entry.planned) * 100 : 0;
  return {
    name: entry.component,
    family: entry.family,
    epic: entry.epic,
    planned: entry.planned,
    done,
    pct,
    status:
      done >= entry.planned && entry.planned > 0
        ? 'available'
        : done > 0
          ? 'progress'
          : 'planned',
    number: componentNumber(entry.component),
    folder: folderByName.get(entry.component),
  };
});

export const progressByName = new Map(
  progress.map((item) => [item.name, item]),
);
export const catalogTotals = (() => {
  const plannedTotal = progress.reduce((sum, item) => sum + item.planned, 0);
  const doneTotal = progress.reduce((sum, item) => sum + item.done, 0);
  return {
    components: progress.length,
    available: progress.filter((item) => item.status === 'available').length,
    inProgress: progress.filter((item) => item.status === 'progress').length,
    planned: progress.filter((item) => item.status === 'planned').length,
    featuresPlanned: plannedTotal,
    featuresDone: doneTotal,
    pct: plannedTotal ? (doneTotal / plannedTotal) * 100 : 0,
  };
})();
export const familyOrder = [...new Set(progress.map((item) => item.family))];

/** Catalog name for an examples folder or page slug (copy-button -> WarCopyButton, grid -> WarGrid). */
export const componentNameForSlug = (slug: string): string | undefined => {
  const name = folderName(slug);
  return progressByName.has(name) ? name : undefined;
};
