import type { WarAccordionData } from './war-accordion.js';

export type WarAccordionGroupOrder = 'config' | 'alphabetical';
export interface WarAccordionGroupConfig {
  id: string;
  label?: string;
}
export type WarAccordionGroupBy = (
  entry: WarAccordionData,
  index: number,
) => string | undefined | null;
export interface WarAccordionSection<
  T = { entry: WarAccordionData; index: number },
> {
  id: string;
  label: string;
  items: T[];
}
export interface WarAccordionSectionToggleDetail {
  id: string;
  collapsed: boolean;
}

export interface GroupOptions {
  groups: readonly WarAccordionGroupConfig[];
  groupBy?: WarAccordionGroupBy;
  groupField: string;
  groupOrder: WarAccordionGroupOrder;
  otherLabel: string;
  locale: string;
}

export const OTHER_SECTION = '__other';

/** Splits entries into sections; items without a key go to the "Other" section. */
export function groupEntries(
  data: ReadonlyArray<{ entry: WarAccordionData; index: number }>,
  options: GroupOptions,
): WarAccordionSection[] {
  const sections = new Map<string, WarAccordionSection>();
  for (const group of options.groups)
    sections.set(group.id, {
      id: group.id,
      label: group.label ?? group.id,
      items: [],
    });
  const other: WarAccordionSection = {
    id: OTHER_SECTION,
    label: options.otherLabel,
    items: [],
  };
  for (const unit of data) {
    const raw = options.groupBy
      ? options.groupBy(unit.entry, unit.index)
      : unit.entry[options.groupField];
    const key =
      typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '';
    if (!key) {
      other.items.push(unit);
      continue;
    }
    let section = sections.get(key);
    if (!section) {
      if (options.groups.length > 0 && !options.groupBy) {
        other.items.push(unit);
        continue;
      }
      section = { id: key, label: key, items: [] };
      sections.set(key, section);
    }
    section.items.push(unit);
  }
  let list = [...sections.values()];
  if (options.groupOrder === 'alphabetical')
    list = list.sort((a, b) =>
      a.label.localeCompare(b.label, options.locale || undefined),
    );
  return other.items.length > 0 ? [...list, other] : list;
}
