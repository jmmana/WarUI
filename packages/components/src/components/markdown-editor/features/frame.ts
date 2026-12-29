/** Layout, sizing and fullscreen: everything a page turns on around the panes. */
import { html, type ReactiveController } from 'lit';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import { applyDock, renderMobileBar } from '../markdown-editor-frame-mobile.js';
import {
  applyFullscreen,
  applyOutlineDock,
  applySticky,
  handleEscapeStart,
  handleFrameKey,
} from '../markdown-editor-frame-screen.js';
import {
  applyContentWidth,
  applyHeight,
  renderGrip,
} from '../markdown-editor-frame-size.js';
import { getFrameState } from '../markdown-editor-frame-state.js';
import {
  applyStatus,
  renderStatusBar,
} from '../markdown-editor-frame-status.js';
import { frameStyles } from '../markdown-editor-frame-styles.js';
import { renderViewBar } from '../markdown-editor-frame-views.js';
import { setRatio } from '../markdown-editor-divider.js';

export const styles = frameStyles;

const CARET = ['keyup', 'pointerup', 'select', 'input', 'focusin'] as const;

/** Home and a double click put an opted-in divider back to the middle. */
function handleDividerReset(editor: MarkdownEditorHost, event: Event): void {
  const target = event.composedPath()[0] as HTMLElement;
  if (!editor.resizableSplit || editor.disabled) return;
  if (!target.matches?.('.divider')) return;
  if (event.type === 'keydown' && (event as KeyboardEvent).key !== 'Home')
    return;
  event.preventDefault();
  event.stopPropagation();
  setRatio(editor, 0.5, true);
}

/** The listeners of one editor: each with its target. */
function getListeners(
  editor: MarkdownEditorHost,
): ReadonlyArray<readonly [EventTarget, string, EventListener, boolean?]> {
  const root = editor.renderRoot;
  const view = editor.ownerDocument.defaultView!;
  const reset = (event: Event) => handleDividerReset(editor, event);
  const caret = () => {
    applyStatus(editor);
    applyHeight(editor);
    applyDock(editor);
  };
  const move = () => {
    applyOutlineDock(editor);
    applySticky(editor);
    applyDock(editor);
  };
  return [
    [
      root,
      'keydown',
      (e) => handleEscapeStart(editor, e as KeyboardEvent),
      true,
    ],
    [root, 'keydown', reset, true],
    [root, 'dblclick', reset],
    [editor, 'keydown', (e) => handleFrameKey(editor, e as KeyboardEvent)],
    [editor, 'war-previewrender', () => applyHeight(editor)],
    ...CARET.map((type) => [root, type, caret] as const),
    [root, 'focusout', move],
    [view, 'scroll', move, true],
    [view, 'resize', move],
    ...(view.visualViewport
      ? [
          [view.visualViewport, 'resize', move] as const,
          [view.visualViewport, 'scroll', move] as const,
        ]
      : []),
  ];
}

/** Applies what the template cannot say: heights, the top layer and the figures. */
export function createController(
  editor: MarkdownEditorHost,
): ReactiveController {
  let listeners: ReturnType<typeof getListeners> = [];
  return {
    hostConnected() {
      listeners = getListeners(editor);
      for (const [target, type, run, capture] of listeners)
        target.addEventListener(type, run, capture);
    },
    hostDisconnected() {
      for (const [target, type, run, capture] of listeners)
        target.removeEventListener(type, run, capture);
      // Out of the page nothing is fullscreen: give the page its scroll back.
      const state = getFrameState(editor);
      state.applyRestore?.();
      state.applyRestore = undefined;
      state.isFull = false;
    },
    hostUpdated() {
      applyFullscreen(editor);
      applyContentWidth(editor);
      applyOutlineDock(editor);
      applyStatus(editor);
      applyHeight(editor);
      applySticky(editor);
      applyDock(editor);
    },
  };
}

/** The parts above the panes and under them. */
export function render(editor: MarkdownEditorHost, place: 'head' | 'foot') {
  return place === 'head'
    ? html`${renderViewBar(editor)}${renderMobileBar(editor, 'head')}`
    : html`${renderStatusBar(editor)}${renderMobileBar(editor, 'foot')}${renderGrip(editor)}`;
}
