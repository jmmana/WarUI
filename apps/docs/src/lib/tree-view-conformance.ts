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

const TOUCH_STEPS = [
  'Swipe right until "main.ts" is read, then double tap it.',
  'Swipe to the "Move" button and double tap. Expect "main.ts picked up".',
  'Swipe to "docs" and double tap. Expect "Inside docs".',
  'Swipe to the "Inside" button and double tap. Expect "main.ts moved to docs".',
  'Pick a node up again and double tap "Cancel". Expect "Move cancelled."',
];

const SCRIPTS: readonly (readonly [string, readonly string[]])[] = [
  [
    'NVDA with a desktop browser',
    [
      'Tab into the tree and press the Down arrow until "main.ts" is read.',
      'Press Enter. Expect "main.ts picked up. Choose a target, then where to put it."',
      'Press the Down arrow to "docs". Expect "Inside docs".',
      'Press Enter. Expect "main.ts moved to docs", with its position.',
      'Pick a node up again and press Escape. Expect "Move cancelled."',
    ],
  ],
  ['VoiceOver on iOS', TOUCH_STEPS],
  ['TalkBack on Android', TOUCH_STEPS],
];

/** The steps to check the move by ear, to be run with Move mode on. */
export function renderScreenReaderScript(document: Document): HTMLElement {
  const panel = document.createElement('details');
  panel.appendChild(document.createElement('summary')).textContent =
    'Screen reader test script';
  for (const [reader, steps] of SCRIPTS) {
    panel.appendChild(document.createElement('h4')).textContent = reader;
    const list = panel.appendChild(document.createElement('ol'));
    for (const step of steps)
      list.appendChild(document.createElement('li')).textContent = step;
  }
  return panel;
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
