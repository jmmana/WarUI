/** The bar of move mode: taps that do what dragging does. */
import { html, nothing } from 'lit';
import type { TreeViewHost } from './tree-view-host.js';
import type { WarTreeMovePlace } from './tree-view-types.js';

/** What the bar shows and what its buttons do. */
export interface MoveBarState {
  keys: readonly string[];
  target: string | undefined;
  place: WarTreeMovePlace;
  begin(): void;
  complete(place: WarTreeMovePlace): void;
  cancel(): void;
  getLabel(key: string): string;
}

const PLACES = [
  ['before', 'treeView.moveBefore'],
  ['inside', 'treeView.moveInside'],
  ['after', 'treeView.moveAfter'],
] as const;

/** A Move button; while carrying, the places and a way out. */
export function renderMoveBar(host: TreeViewHost, state: MoveBarState) {
  if (host.moveTargetPicker === 'none') return nothing;
  if (state.keys.length) return renderChoices(host, state);
  if (!host.moveMode) return nothing;
  return html`<div part="move-bar">
    <button
      part="move-action move-start"
      type="button"
      ?disabled=${host.disabled}
      @click=${() => state.begin()}
    >
      ${host.message('treeView.move')}
    </button>
  </div>`;
}

function renderChoices(host: TreeViewHost, state: MoveBarState) {
  const { keys, target, place } = state;
  const label =
    keys.length > 1 ? String(keys.length) : state.getLabel(keys[0]!);
  return html`<div
    part="move-bar"
    role="group"
    aria-label=${host.message('treeView.move')}
  >
    <span part="move-status"
      >${host.message('treeView.moving', { label })}</span
    >
    ${PLACES.map(
      ([name, text]) =>
        html`<button
          part="move-action move-${name}"
          type="button"
          ?disabled=${target === undefined}
          aria-pressed=${String(target !== undefined && place === name)}
          @click=${() => state.complete(name)}
        >
          ${host.message(text)}
        </button>`,
    )}
    <button
      part="move-action move-cancel"
      type="button"
      @click=${() => state.cancel()}
    >
      ${host.message('treeView.moveCancel')}
    </button>
  </div>`;
}
