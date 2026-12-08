import { css, type CSSResult } from 'lit';

/** The part of a card the interaction helpers need to know about. */
export interface CardPeer extends HTMLElement {
  name: string;
  rovingTabindex: boolean;
  reorderable: boolean;
  disabled: boolean;
}

const NESTED_TAGS = new Set([
  'A',
  'BUTTON',
  'INPUT',
  'SELECT',
  'TEXTAREA',
  'SUMMARY',
  'LABEL',
  'WAR-BUTTON',
]);
const NESTED_ROLES = new Set([
  'button',
  'link',
  'menu',
  'menuitem',
  'checkbox',
  'radio',
  'switch',
  'tab',
]);

/** True when the event came from an interactive element inside the card, not from the card surface. */
export function fromNestedControl(event: Event, host: Element): boolean {
  for (const node of event.composedPath()) {
    if (node === host) return false;
    if (!(node instanceof Element)) continue;
    if (NESTED_TAGS.has(node.tagName) || node.hasAttribute('data-war-control'))
      return true;
    const role = node.getAttribute('role');
    if (role && NESTED_ROLES.has(role)) return true;
  }
  return false;
}

/** Returns the URL when it is safe to navigate to (no script or data schemes), otherwise ''. */
export function safeHref(value: string): string {
  const text = value.trim();
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(text.replace(/[\u0000- ]/g, ''));
  if (
    scheme &&
    !['http', 'https', 'mailto', 'tel'].includes(
      (scheme[1] ?? '').toLowerCase(),
    )
  )
    return '';
  return text;
}

/** Cards that share `card`'s group: the same `name` in the same root, else the same parent. */
export function groupOf<T extends CardPeer>(card: T): T[] {
  const tag = card.localName;
  const scope: ParentNode = card.name
    ? (card.getRootNode() as ParentNode)
    : (card.parentElement ?? card.ownerDocument);
  const all = [...scope.querySelectorAll(tag)] as T[];
  return card.name
    ? all.filter((peer) => peer.name === card.name)
    : all.filter((peer) => peer.parentElement === card.parentElement);
}

/** Final index of a card dropped on the `edge` of the card at `target` in a list without the dragged card. */
export function dropIndex(target: number, edge: 'before' | 'after'): number {
  return edge === 'before' ? target : target + 1;
}

/** Styles of the interactive features: favourite, pending, menu, drop indicator. */
export const interactionStyles: CSSResult = css`
  :host {
    position: relative;
  }
  [part~='favourite'] {
    flex: none;
    font: inherit;
    color: var(--war-card-favourite-color, var(--war-color-on-surface-subtle));
    background: transparent;
    border: 0;
    min-width: 2rem;
    min-height: 2rem;
    cursor: pointer;
  }
  [part~='favourite'][data-on] {
    color: var(--war-card-favourite-color, var(--war-color-warning));
  }
  [part~='favourite']:disabled {
    cursor: default;
  }
  article[data-pending] .content,
  article[data-pending] [part~='media'] {
    opacity: 0.55;
  }
  [part~='spinner'] {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    z-index: 2;
    width: 1.5rem;
    height: 1.5rem;
    margin: -0.75rem 0 0 -0.75rem;
    border: 3px solid var(--war-color-border-subtle);
    border-block-start-color: var(--war-color-primary);
    border-radius: 50%;
    animation: war-card-spin 0.8s linear infinite;
  }
  @keyframes war-card-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) [part~='spinner'] {
      animation: none;
      border-style: dotted;
    }
  }
  :host([data-dragging]) {
    opacity: 0.5;
  }
  [part~='drop-indicator'] {
    position: absolute;
    z-index: 3;
    pointer-events: none;
    background: var(--war-card-drop-color, var(--war-color-primary));
    inset-inline: 0;
    block-size: 3px;
  }
  [part~='drop-indicator'][data-edge='before'] {
    inset-block-start: -2px;
  }
  [part~='drop-indicator'][data-edge='after'] {
    inset-block-end: -2px;
  }
  [part~='drop-indicator'][data-axis='horizontal'] {
    inset-block: 0;
    inset-inline: auto;
    block-size: auto;
    inline-size: 3px;
  }
  [part~='drop-indicator'][data-axis='horizontal'][data-edge='before'] {
    inset-block-start: 0;
    inset-inline-start: -2px;
  }
  [part~='drop-indicator'][data-axis='horizontal'][data-edge='after'] {
    inset-block-end: 0;
    inset-inline-end: -2px;
  }
  [part~='context-menu'] {
    position: absolute;
    z-index: 10;
    display: flex;
    flex-direction: column;
    min-width: 10rem;
    padding: var(--war-space-xs);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    box-shadow: 0 4px 12px
      color-mix(in oklab, var(--war-color-on-surface) 22%, transparent);
  }
  [part~='context-item'] {
    font: inherit;
    color: inherit;
    text-align: start;
    background: transparent;
    border: 0;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
    cursor: pointer;
  }
  [part~='context-item']:hover,
  [part~='context-item']:focus-visible {
    background: color-mix(
      in oklab,
      var(--war-color-on-surface) 10%,
      transparent
    );
  }
  [part~='context-item']:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
