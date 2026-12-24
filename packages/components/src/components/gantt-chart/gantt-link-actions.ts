/** Choosing a link and removing it: pointer, keys, menu and methods. */
import type { ReactiveController } from 'lit';
import {
  applyLink,
  applyRelink,
  applyUnlink,
  type LinkOptions,
} from './gantt-link-commit.js';
import { getHistory } from './gantt-history.js';
import { isLinkOpen } from './gantt-link-rules.js';
import { GanttFormat } from './gantt-format.js';
import { handleAnnounce } from './gantt-announce.js';
import { closeLinkMenu, openLinkMenu } from './gantt-link-menu.js';
import { formatHiddenNote } from './gantt-link-collapse.js';
import { handleLinkEndsReset } from './gantt-link-keys.js';
import { createSelectionSync } from './gantt-link-selection.js';
import { createLinkWalk } from './gantt-link-walk.js';
import { createHighlight } from './gantt-link-highlight.js';
import {
  applyLinkEditor,
  closeLinkEditor,
  syncLinkEditor,
} from './gantt-link-editor.js';
import { syncIssues } from './gantt-link-issues.js';
import { formatNotation } from './gantt-link-notation.js';
import {
  formatViolationNote,
  syncViolations,
} from './gantt-link-violations.js';
import { createExitSync } from './gantt-link-offscreen.js';
import { createPredecessorText } from './gantt-link-text.js';
import { formatLink } from './gantt-link-format.js';
import { getLinkId } from './gantt-link-id.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type {
  WarGanttDependency,
  WarGanttLink,
  WarGanttLinkChanges,
} from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

const getLinkById = (
  host: WarGanttChart,
  id: string,
): WarGanttDependency | undefined =>
  host.dependencies.find((link) => getLinkId(host, link) === id);

/** Selects the link with an id, or none, and tells the application. */
export function setSelectedLink(host: WarGanttChart, id: string): boolean {
  const old = host.selectedLinkId;
  const link = host.linkSelection ? getLinkById(host, id) : undefined;
  if (id && !link) return false;
  if (old === id) return true;
  host.selectedLinkId = id;
  const before = old ? getLinkById(host, old) : undefined;
  if (before) host.onLinkDeselect?.(formatLink(before));
  if (!link) return true;
  host.onLinkSelect?.(formatLink(link));
  const { byId } = getData(host).model;
  handleAnnounce(
    host,
    new GanttFormat(host.languageTag).text('SelectedLink', {
      from: byId.get(String(link.from))?.task.name ?? '',
      to: byId.get(String(link.to))?.task.name ?? '',
    }),
  );
  return true;
}

/** `selectLink()`: chooses a link and scrolls to where it ends. */
export function applySelection(host: WarGanttChart, id: string): boolean {
  if (!setSelectedLink(host, id)) return false;
  const link = getLinkById(host, id);
  // Merged or hidden links need both ends open to be seen.
  if (link && host.collapsedLinkMode !== 'reroute')
    host.scrollToTask(String(link.from));
  if (link) host.scrollToTask(String(link.to));
  return true;
}

/** `focusLink()`: selects a link and leaves the keys on the chart. */
export function applyLinkFocus(host: WarGanttChart, id: string): boolean {
  if (!id || !applySelection(host, id)) return false;
  void host.updateComplete.then(() =>
    host.renderRoot
      .querySelector<HTMLElement>('.root')
      ?.focus({ preventScroll: true }),
  );
  return true;
}

/** Removes a link; false for an unknown id, a read-only chart or a refusal. */
export function applyLinkRemoval(
  host: WarGanttChart,
  id: string,
  options: LinkOptions = {},
): boolean {
  const link = getLinkById(host, id);
  const isKept = host.readonly && !options.force;
  if (!link || isKept || !applyUnlink(host, link, options)) return false;
  if (host.selectedLinkId === id) setSelectedLink(host, '');
  return true;
}

/** `addLink()`: the link as `links` takes it. */
export function applyLinkAddition(
  host: WarGanttChart,
  { source, target, ...link }: WarGanttLink,
  options: LinkOptions = {},
): boolean {
  if (host.readonly && !options.force) return false;
  return applyLink(host, { ...link, from: source, to: target }, options);
}

/** `updateLink()`: a new type, lag or unit for a link. */
export function applyLinkUpdate(
  host: WarGanttChart,
  id: string,
  changes: WarGanttLinkChanges,
  options: LinkOptions = {},
): boolean {
  const old = getLinkById(host, id);
  if (!old || (host.readonly && !options.force)) return false;
  return applyRelink(host, old, { ...old, ...changes }, options);
}

/** `undo()` and `redo()`. */
export function applyStep(
  host: WarGanttChart,
  action: 'undo' | 'redo',
  { force = false }: LinkOptions = {},
): boolean {
  if (host.readonly && !force) return false;
  return getHistory(host).applyStep(action, force);
}

/** A removal the user asked for, confirmed first when `confirmLinkDelete`. */
async function handleRemoval(host: WarGanttChart, id: string): Promise<void> {
  const link = getLinkById(host, id);
  if (!link || host.readonly || !isLinkOpen(host, link, true)) return;
  const ask = host.confirmLinkDelete;
  const view = host.ownerDocument.defaultView!;
  const isAgreed =
    typeof ask === 'function'
      ? await ask(formatLink(link))
      : !ask ||
        view.confirm(new GanttFormat(host.languageTag).text('DeleteLink'));
  if (isAgreed) applyLinkRemoval(host, id);
}

const getOrigin = (event: Event) => event.composedPath()[0] as HTMLElement;

/** Delete and Backspace remove the selected link; Escape lets it go. */
function handleKey(host: WarGanttChart, event: KeyboardEvent): void {
  if (!getOrigin(event).classList.contains('root')) return;
  const letter = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && (letter === 'z' || letter === 'y')) {
    event.preventDefault();
    const isRedo = letter === 'y' || event.shiftKey;
    return void applyStep(host, isRedo ? 'redo' : 'undo');
  }
  const id = host.selectedLinkId;
  if (!id) return;
  if (event.key === 'Escape') return void setSelectedLink(host, '');
  if (event.key === 'Enter' && applyLinkEditor(host, id)) {
    event.preventDefault();
    return event.stopImmediatePropagation();
  }
  if (event.key !== 'Delete' && event.key !== 'Backspace') return;
  event.preventDefault();
  void handleRemoval(host, id);
}

/** A press chooses the link under it; anywhere else lets go of the choice. */
function handlePress(host: WarGanttChart, event: PointerEvent): void {
  const target = getOrigin(event);
  if (target.closest?.('.link-menu')) return;
  closeLinkMenu(host);
  const id = target.dataset?.['link'];
  if (id === undefined) return void setSelectedLink(host, '');
  // Keeps the press from moving the focus into the drawing.
  event.preventDefault();
  if (event.button !== 0 || !setSelectedLink(host, id)) return;
  // The lines are decoration to assistive technology: the chart has the focus.
  host.renderRoot
    .querySelector<HTMLElement>('.root')!
    .focus({ preventScroll: true });
}

/** The menu of a link, when `linkContextMenu`. */
function handleMenu(host: WarGanttChart, event: MouseEvent): void {
  const id = getOrigin(event).dataset?.['link'];
  if (id === undefined || !host.linkContextMenu || host.readonly) return;
  event.preventDefault();
  setSelectedLink(host, id);
  openLinkMenu(host, event, () => void handleRemoval(host, id));
}

/** The keys, presses and menus the links answer to. */
function applyListeners(host: WarGanttChart): void {
  const root = host.renderRoot as ShadowRoot;
  const listeners: [string, (event: never) => void][] = [
    ['keydown', (event: KeyboardEvent) => handleKey(host, event)],
    ['pointerdown', (event: PointerEvent) => handlePress(host, event)],
    ['contextmenu', (event: MouseEvent) => handleMenu(host, event)],
    [
      'dblclick',
      (event: MouseEvent) => {
        const id = getOrigin(event).dataset?.['link'];
        if (id !== undefined) applyLinkEditor(host, id);
      },
    ],
    [
      'focusout',
      (event: FocusEvent) => {
        const next = event.relatedTarget as Node | null;
        const isLeft = !next || !root.contains(next);
        if (getOrigin(event).classList.contains('root') && isLeft)
          setSelectedLink(host, '');
      },
    ],
  ];
  for (const [name, handle] of listeners)
    root.addEventListener(name, handle as EventListener);
}

/** Listens on the chart while there are links. */
export function createController(host: WarGanttChart): ReactiveController {
  applyListeners(host);
  const syncExits = createExitSync(host);
  createPredecessorText(host);
  const highlight = createHighlight(host);
  host.predecessorText = (id) => formatNotation(host, id);
  createLinkWalk(host, { select: setSelectedLink, remove: handleRemoval });
  host.linkNote = (node) =>
    [formatHiddenNote(host, node), formatViolationNote(host, node)]
      .filter(Boolean)
      .join(', ');
  const sync = createSelectionSync(host, setSelectedLink, getLinkById);
  return {
    hostUpdate: () => {
      if (!host.linkFrom) handleLinkEndsReset(host);
      syncIssues(host);
      syncViolations(host);
      syncLinkEditor(host);
      sync();
    },
    hostUpdated: () => {
      syncExits();
      highlight.sync();
    },
    hostDisconnected: () => {
      highlight.close();
      closeLinkEditor(host);
      closeLinkMenu(host);
    },
  };
}
