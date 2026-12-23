import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import './rte-core.js';
import { tokensOf } from './rte-doc.js';
import './rte-serialize.js';
import './rte-schema.js';
import { textSel } from './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import { domToPos, posToDom, renderInto } from './rte-view.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import './rte-editor-document.js';
import './rte-editor-selection.js';

/** Executes renderEditorView for WarRichTextEditor. */
export function renderEditorView(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const surface = internals.surface;
  const core = internals.core;
  if (!surface || !core || internals.syncing) return;
  internals.syncing = true;
  try {
    internals.map = new WeakMap();
    renderInto(surface, core.getValue(), core.schema, internals.map);
    const empty = isEditorEmpty(host);
    surface.classList.toggle('empty', empty);
    const sel = core.state.selection;
    if (sel.type === 'node') {
      for (const el of surface.querySelectorAll('[data-node]'))
        if (internals.map.get(el)?.start === sel.from)
          (el as HTMLElement).dataset['selected'] = '';
    }
    applyDomSelection(host);
  } finally {
    internals.syncing = false;
  }

}

/** Executes isEditorEmpty for WarRichTextEditor. */
export function isEditorEmpty(host: RichTextEditorHost): boolean {
  const internals = getRichTextEditorInternals(host);
  const doc = internals.core!.getValue();
  const toks = tokensOf(doc);
  return (
    !toks.some((t) => t.k === 't' || t.k === 'l') &&
    toks.filter((t) => t.k === 'o').length <= 1
  );

}

/** Executes applyDomSelection for WarRichTextEditor. */
export function applyDomSelection(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const surface = internals.surface;
  const core = internals.core;
  if (!surface || !core || internals.syncing === undefined) return;
  const doc = host.ownerDocument;
  const rootNode = host.renderRoot as ShadowRoot;
  let active: Element | null = null;
  try {
    active = rootNode.activeElement ?? doc.activeElement;
  } catch {
    // some DOM implementations throw while another shadow tree owns the focus
  }
  if (active !== surface) return;
  const sel =
    (
      rootNode as unknown as { getSelection?: () => Selection | null }
    ).getSelection?.() ?? doc.getSelection?.();
  if (!sel || !sel.setBaseAndExtent) return;
  const model = core.state.selection;
  if (model.type === 'all') {
    // Selected on screen too, or the next selectionchange reads a caret back.
    sel.setBaseAndExtent(surface, 0, surface, surface.childNodes.length);
    return;
  }
  if (model.type !== 'text') return;
  const a = posToDom(internals.map, surface, model.anchor!);
  const h = posToDom(internals.map, surface, model.head!);
  if (a && h) {
    internals.syncing = true;
    try {
      sel.setBaseAndExtent(a.node, a.offset, h.node, h.offset);
    } finally {
      internals.syncing = false;
    }
  }

}

/** True while the screen selection still covers everything the surface holds. */
function isWholeSurface(selection: Selection, surface: HTMLElement): boolean {
  return (
    selection.anchorNode === surface &&
    selection.focusNode === surface &&
    selection.anchorOffset === 0 &&
    selection.focusOffset === surface.childNodes.length
  );
}

/** Executes syncModelFromDom for WarRichTextEditor. */
export function syncModelFromDom(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const surface = internals.surface;
  const core = internals.core;
  if (!surface || !core || internals.syncing || core.isComposing) return;
  const rootNode = host.renderRoot as ShadowRoot;
  const sel =
    (
      rootNode as unknown as { getSelection?: () => Selection | null }
    ).getSelection?.() ?? host.ownerDocument.getSelection?.();
  if (!sel || !sel.anchorNode || !sel.focusNode) return;
  if (!surface.contains(sel.anchorNode) || !surface.contains(sel.focusNode))
    return;
  if (core.state.selection.type === 'all' && isWholeSurface(sel, surface)) return;
  const a = domToPos(internals.map, surface, sel.anchorNode, sel.anchorOffset);
  const h = domToPos(internals.map, surface, sel.focusNode, sel.focusOffset);
  if (a === null || h === null) return;
  const next = textSel(a, h);
  const cur = core.state.selection;
  if (cur.type === 'text' && cur.anchor === a && cur.head === h) return;
  core.setSelection(next, 'user');

}

/** Executes addDocumentListeners for WarRichTextEditor. */
export function addDocumentListeners(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  if (internals.listenersOn) return;
  internals.listenersOn = true;
  internals.selectionListener ??= () => handleSelectionChange(host);
  host.ownerDocument.addEventListener('selectionchange', internals.selectionListener);

}

/** Executes removeDocumentListeners for WarRichTextEditor. */
export function removeDocumentListeners(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  internals.listenersOn = false;
  if (internals.selectionListener) host.ownerDocument.removeEventListener('selectionchange', internals.selectionListener);

}

/** Handles handleSelectionChange for WarRichTextEditor. */
export function handleSelectionChange(host: RichTextEditorHost): void {
  return syncModelFromDom(host);
}
