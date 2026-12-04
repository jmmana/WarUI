import catalogData from '../data/catalog.json';
import wargridData from '../data/wargrid.json';
import { examples } from './examples.js';

export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const href = (path: string): string => `${base}${path}`;

export interface Family {
  id: string;
  name: string;
  count: number;
}
export interface CatalogComponent {
  id: string;
  name: string;
  family: string;
  epic: number | null;
}
export interface Area {
  code: string;
  title: string;
  issues: number[];
}
export interface Spec {
  id: string;
  area: string;
  issue: number;
  title: string;
  priority: string;
  scope: string;
  summary: string;
  scenario: string;
  api: string[];
  liveExample: string;
  expected: string;
  criteria: string[];
  deps: string[];
}
export type Status = 'shipped' | 'available' | 'progress' | 'planned';
export type Entry = (typeof examples)[number];

export const families = catalogData.families as Family[];
export const components = catalogData.components as CatalogComponent[];
export const areas = wargridData.areas as Area[];
export const specs = wargridData.features as Spec[];
export const specById = new Map(specs.map((spec) => [spec.id, spec]));
export const areaByCode = new Map(areas.map((area) => [area.code, area]));

/** Example folders whose name differs from the catalog name. */
const FOLDER: Record<string, string> = {
  WarGrid: 'grid',
  WarButton: 'button',
  WarCollapse: 'collapse',
  WarEmptyState: 'empty-state',
  WarCalendar: 'calendar',
  WarDockManager: 'dock',
  WarProgressBar: 'progress-bar',
};
export const slugOf = (name: string): string =>
  FOLDER[name] ?? name.replace(/^War/, '').toLowerCase();
export const componentBySlug = new Map(
  components.map((component) => [slugOf(component.name), component]),
);

export const examplesByComponent = new Map<string, Entry[]>();
for (const entry of examples) {
  const list = examplesByComponent.get(entry.component) ?? [];
  list.push(entry);
  examplesByComponent.set(entry.component, list);
}

export const shippedGrid = new Set(
  (examplesByComponent.get('grid') ?? []).map((entry) => entry.featureId),
);
export const featureStatus = (id: string): Status =>
  shippedGrid.has(id) ? 'shipped' : 'planned';

export function componentStatus(name: string): Status {
  const count = examplesByComponent.get(slugOf(name))?.length ?? 0;
  if (!count) return 'planned';
  return name === 'WarButton' ? 'available' : 'progress';
}

export const STATUS_LABEL: Record<Status, string> = {
  shipped: 'Shipped',
  available: 'Available',
  progress: 'In progress',
  planned: 'Planned',
};

export function areaStats(code: string): { total: number; done: number } {
  const list = specs.filter((spec) => spec.area === code);
  return { total: list.length, done: list.filter((spec) => shippedGrid.has(spec.id)).length };
}

export const featurePath = (component: string, id: string): string =>
  href(`/components/${component}/${id}/`);
export const componentPath = (slug: string): string => href(`/components/${slug}/`);

export const gridTotals = {
  total: specs.length,
  shipped: specs.filter((spec) => shippedGrid.has(spec.id)).length,
};
