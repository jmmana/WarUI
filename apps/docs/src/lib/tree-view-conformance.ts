/** The checklist and announcement log beside the pointer gesture example. */
import type { WarTreeView } from '@warlockcode/warui';
import {
  getGestureChecks,
  type GestureSettings,
} from './tree-view-gestures.js';

/** A table that maps each gesture to its alternative, with pass or fail. */
export function renderChecklist(
  document: Document,
  settings: GestureSettings,
): HTMLTableElement {
  const table = document.createElement('table');
  table.createCaption().textContent = 'Gesture alternatives';
  const head = table.createTHead().insertRow();
  for (const title of ['Gesture', 'Alternative', 'Result'])
    head.appendChild(document.createElement('th')).textContent = title;
  const body = table.createTBody();
  for (const check of getGestureChecks(settings)) {
    const row = body.insertRow();
    for (const text of [
      check.gesture,
      check.alternative,
      check.passes ? 'Pass' : 'Fail',
    ])
      row.insertCell().textContent = text;
  }
  return table;
}

/** Copies what the tree says to screen readers into a visible list. */
export function renderAnnouncements(tree: WarTreeView): HTMLElement {
  const document = tree.ownerDocument;
  const list = document.createElement('ol');
  list.setAttribute('aria-label', 'Announcements');
  list.setAttribute('aria-hidden', 'true');
  const region = document.querySelector('[data-war-live-region="polite"]');
  if (!region) return list;
  const observer = new MutationObserver(() => {
    if (!list.isConnected) return observer.disconnect();
    if (!region.textContent) return;
    const item = document.createElement('li');
    item.textContent = region.textContent;
    list.append(item);
  });
  observer.observe(region, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  return list;
}
