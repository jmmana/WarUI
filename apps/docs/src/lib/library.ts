/** Data of the Components Library view. Everything is derived from the catalog progress. */
import type { ComponentProgress } from './progress.js';

export interface Section<T = ComponentProgress> {
  id: string;
  title: string;
  items: T[];
}

/** Families shown together under one heading. */
const MERGED: Record<string, string> = {
  'Overlays & Dialogs': 'Feedback & Overlay',
  'Feedback & Indicators': 'Feedback & Overlay',
};
const anchor = (title: string): string =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function sectionsOf<T extends { family: string }>(
  items: readonly T[],
): Section<T>[] {
  const sections = new Map<string, Section<T>>();
  for (const item of items) {
    const title = MERGED[item.family] ?? item.family;
    const section = sections.get(title) ?? {
      id: anchor(title),
      title,
      items: [],
    };
    section.items.push(item);
    sections.set(title, section);
  }
  return [...sections.values()];
}

export type Thumb =
  | 'table'
  | 'tree'
  | 'buttons'
  | 'input'
  | 'choice'
  | 'calendar'
  | 'navigation'
  | 'layout'
  | 'overlay'
  | 'feedback'
  | 'chart'
  | 'board'
  | 'media';

const BY_NAME: readonly [RegExp, Thumb][] = [
  [/Tree/, 'tree'],
  [/Kanban|Gantt|Scheduler|Dashboard|Dock/, 'board'],
  [/Chart|Gauge|Sparkline|Heatmap/, 'chart'],
  [/Calendar|Date|Time/, 'calendar'],
  [/Select|Radio|Checkbox|Switch|ComboBox|AutoComplete|ListBox/, 'choice'],
];
const BY_FAMILY: Record<string, Thumb> = {
  'Data & Grids': 'table',
  'Buttons & Triggers': 'buttons',
  'Form Inputs': 'input',
  'Selection & Pickers': 'choice',
  'Date & Time': 'calendar',
  Navigation: 'navigation',
  'Layout & Surfaces': 'layout',
  'Overlays & Dialogs': 'overlay',
  'Feedback & Indicators': 'feedback',
  'Charts & Data Viz': 'chart',
  'Enterprise Productivity': 'board',
  'Media & Documents': 'media',
};
export const thumbOf = (
  item: Pick<ComponentProgress, 'name' | 'family'>,
): Thumb =>
  BY_NAME.find(([pattern]) => pattern.test(item.name))?.[1] ??
  BY_FAMILY[item.family] ??
  'layout';
