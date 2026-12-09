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
