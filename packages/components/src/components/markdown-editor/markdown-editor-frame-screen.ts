/** Fullscreen, the sticky toolbar and the docked outline. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  getFramePart,
  getFrameState,
  hasViewButton,
} from './markdown-editor-frame-state.js';
import { getMessage } from './markdown-editor-messages.js';

/** Keeps the page, pane scrolls and focus, and gives back what puts them back. */
function getPageRestore(editor: MarkdownEditorHost): () => void {
  const page = editor.ownerDocument.documentElement;
  const view = editor.ownerDocument.defaultView;
  const { overflow } = page.style;
  const x = view?.scrollX ?? 0;
  const y = view?.scrollY ?? 0;
  const focused = (editor.renderRoot as ShadowRoot)
    .activeElement as HTMLElement | null;
  page.style.overflow = 'hidden';
  return () => {
    page.style.overflow = overflow;
    view?.scrollTo?.(x, y);
    focused?.focus({ preventScroll: true });
  };
}

/** Runs a change that moves the base, keeping what the panes had scrolled. */
function applyKeepingScroll(editor: MarkdownEditorHost, run: () => void): void {
  const panes = [
    ...editor.renderRoot.querySelectorAll<HTMLElement>('.pane, textarea'),
  ];
  const tops = panes.map((pane) => pane.scrollTop);
  const focused = (editor.renderRoot as ShadowRoot)
    .activeElement as HTMLElement | null;
  run();
  panes.forEach((pane, index) => (pane.scrollTop = tops[index]!));
  focused?.focus({ preventScroll: true });
}

/** Enters or leaves fullscreen to match the property; the top layer escapes any ancestor. */
export function applyFullscreen(editor: MarkdownEditorHost): void {
  const state = getFrameState(editor);
  const base = getFramePart(editor, '.base');
  const wanted = editor.fullscreen && editor.isConnected;
  if (!base || wanted === state.isFull) return;
  state.isFull = wanted;
  const restore = wanted ? getPageRestore(editor) : state.applyRestore;
  applyKeepingScroll(editor, () => {
    base.toggleAttribute('data-fullscreen', wanted);
    if (wanted) {
      base.setAttribute('popover', 'manual');
      base.showPopover?.();
    } else {
      if (base.matches('[popover]')) base.hidePopover?.();
      base.removeAttribute('popover');
    }
  });
  state.applyRestore = wanted ? restore : undefined;
  if (!wanted) restore?.();
  editor.emit('fullscreen-change', { fullscreen: wanted });
}

/** Notes, before the bar handles it, that Escape belongs to an open bar. */
export function handleEscapeStart(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Escape') return;
  getFrameState(editor).hasLayer =
    editor.helpOpen || !!getFramePart(editor, '.find, .goto');
}

/** Escape and the two opt-in shortcuts. */
export function handleFrameKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || editor.disabled) return;
  if (event.key === 'Escape') {
    if (!editor.fullscreen) return;
    if (getFrameState(editor).hasLayer) {
      if (getFramePart(editor, '.find')) void editor.closeFind();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    editor.toggleFullscreen(false);
    return;
  }
  const isMod = editor.isMac ? event.metaKey : event.ctrlKey;
  if (!isMod || !event.shiftKey || event.altKey) return;
  const key = event.key.toLowerCase();
  const { layoutShortcuts } = editor;
  if (key === 'f' && (layoutShortcuts || hasViewButton(editor, 'fullscreen')))
    editor.toggleFullscreen();
  else if (key === 'o' && (layoutShortcuts || hasViewButton(editor, 'outline')))
    editor.toggleOutline();
  else return;
  event.preventDefault();
}

/** Pins the toolbar and marks it while it is stuck. */
export function applySticky(editor: MarkdownEditorHost): void {
  const base = getFramePart(editor, '.base');
  const bar = getFramePart(editor, '.toolbar-anchor');
  if (!base) return;
  base.toggleAttribute('data-sticky', editor.stickyToolbar);
  base.style.setProperty('--_sticky-offset', editor.stickyOffset ?? '0px');
  if (!bar) return;
  // Stuck is out of its natural place, in the page or in any scrolling parent.
  const above = bar.previousElementSibling?.getBoundingClientRect().bottom;
  const natural = above ?? base.getBoundingClientRect().top + base.clientTop;
  bar.toggleAttribute(
    'data-stuck',
    editor.stickyToolbar &&
      !editor.fullscreen &&
      bar.getBoundingClientRect().top > natural + 0.5,
  );
}

/** Docks the outline at one side of the panes; a narrow editor lays it over them. */
export function applyOutlineDock(editor: MarkdownEditorHost): void {
  const base = getFramePart(editor, '.base');
  const panes = getFramePart(editor, '.panes');
  const outline = getFramePart(editor, '.outline');
  if (!base || !panes) return;
  const side = editor.outlinePosition;
  panes.style.marginInlineStart = panes.style.marginInlineEnd = '';
  if (!side || !outline) {
    base.removeAttribute('data-outline');
    return;
  }
  base.dataset['outline'] = side === 'end' ? 'end' : 'start';
  outline.setAttribute(
    'aria-label',
    getMessage(editor, 'outlineRegion', 'Document outline'),
  );
  if (base.offsetWidth >= 640)
    panes.style[side === 'end' ? 'marginInlineEnd' : 'marginInlineStart'] =
      '14rem';
  outline.style.insetBlockStart = `${panes.offsetTop}px`;
  outline.style.blockSize = `${panes.offsetHeight}px`;
}
