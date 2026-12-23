import { html, nothing } from 'lit';
import type {
  QueryGroup,
  QueryRule,
} from '@warlockcode/warui-core/query-builder/api';
import {
  canAdd,
  getNodeName,
  handleDuplicate,
  handleRemove,
  updateNode,
  type QueryPath,
} from './query-builder-editing.js';
import { renderIcon } from './query-builder-icons.js';
import type { BuilderView } from './query-builder-view.js';

/** The chosen value of a select that changed. */
export const getChoice = (event: Event): string =>
  (event.target as HTMLSelectElement).value;

/** The drag handle, when reordering is on. */
export function renderHandle(view: BuilderView, path: QueryPath, name: string) {
  if (!view.element.reorderable || view.isDisabled) return nothing;
  const label = view.text('queryBuilderMove', { name });
  const forward = (event: Event) => view.reorder(event, path);
  return html`<button
    type="button"
    part="handle button"
    class="icon handle"
    data-focus="handle"
    aria-label=${label}
    title=${label}
    @keydown=${forward}
    @pointerdown=${forward}
  >
    ${renderIcon('handle')}
  </button>`;
}

/** Turn off, duplicate and remove. */
export function renderActions(
  view: BuilderView,
  node: QueryRule | QueryGroup,
  path: QueryPath,
) {
  const name = getNodeName(view, path);
  const button = (
    kind: 'disable' | 'duplicate' | 'remove',
    key: string,
    run: () => void,
    isOff = false,
  ) => {
    const label = view.text(key, { name });
    return html`<button
      type="button"
      part="button ${kind}"
      class="icon"
      data-focus=${kind}
      aria-label=${label}
      title=${label}
      aria-pressed=${kind === 'disable' ? String(!!node.disabled) : nothing}
      ?disabled=${view.isDisabled || isOff}
      @click=${run}
    >
      ${renderIcon(kind)}
    </button>`;
  };
  const full = !canAdd(view.element, path.slice(0, -1), node);
  return html`<div part="actions" class="actions">
    ${button('disable', 'queryBuilderDisable', () =>
      updateNode(view, path, { ...node, disabled: !node.disabled }, 'toggle'),
    )}
    ${button('duplicate', 'queryBuilderDuplicate', () => handleDuplicate(view, path), full)}
    ${button('remove', 'queryBuilderRemove', () => handleRemove(view, path))}
  </div>`;
}

/** The group that holds the node at `path`. */
export function getParent(view: BuilderView, path: QueryPath): QueryGroup {
  let group = view.element.value;
  for (const index of path.slice(0, -1))
    group = group.items[index] as QueryGroup;
  return group;
}
