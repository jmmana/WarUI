import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

export interface ModalSemanticsOptions {
  panel: HTMLElement | undefined;
  /** Apply role=dialog and aria-modal=true. Defaults to true. */
  modal?: boolean;
  /** Mark background content inert while modal. Defaults to true. */
  inertBackground?: boolean;
  ariaLabel?: string;
  /** Takes precedence over ariaLabel. */
  ariaLabelledby?: string;
  /** Selector for elements (for example toasts) that stay interactive. */
  allowlist?: string;
  /** Stop marking content inert at this element. Defaults to the whole document. */
  boundary?: Element;
}

const NOT_RENDERED = new Set([
  'head',
  'script',
  'style',
  'link',
  'meta',
  'template',
]);

function inertSiblings(
  parent: ParentNode,
  keep: Element | undefined,
  allowlist: string | undefined,
  applied: Element[],
): void {
  for (const child of Array.from(parent.children)) {
    // Pre-existing inert is never recorded, so it is never removed.
    if (
      child === keep ||
      NOT_RENDERED.has(child.localName) ||
      child.hasAttribute('inert')
    )
      continue;
    if (allowlist && child.matches(allowlist)) continue;
    if (allowlist && child.querySelector(allowlist)) {
      inertSiblings(child, undefined, allowlist, applied);
      continue;
    }
    child.setAttribute('inert', '');
    applied.push(child);
  }
}

/**
 * Marks everything outside the panel's ancestor chain inert and returns the
 * elements it changed. Elements that were already inert are left alone.
 *
 * Browsers without native inert support ignore the attribute. Load a
 * polyfill that honours the inert attribute (such as WICG inert) before use.
 */
export function applyInertBackground(
  panel: HTMLElement,
  allowlist?: string,
  boundary?: Element,
): Element[] {
  const applied: Element[] = [];
  let node: Element = panel;
  while (node !== boundary) {
    const parent = node.parentNode;
    if (parent instanceof ShadowRoot) {
      inertSiblings(parent, node, allowlist, applied);
      node = parent.host;
    } else if (parent instanceof Element) {
      inertSiblings(parent, node, allowlist, applied);
      node = parent;
    } else break;
  }
  return applied;
}

/** Applies dialog ARIA semantics and an inert background, and restores both. */
export class ModalSemanticsController implements ReactiveController {
  private restore?: () => void;

  constructor(
    host: ControllerHost,
    private readonly options: () => ModalSemanticsOptions,
  ) {
    host.addController(this);
  }

  get isActive(): boolean {
    return this.restore !== undefined;
  }

  /** Applies the current options. Calling it again re-reads them. */
  activate(): boolean {
    this.deactivate();
    const options = this.options();
    const panel = options.panel;
    if (!panel) return false;
    const undo: (() => void)[] = [];
    const setAttribute = (name: string, value: string): void => {
      const previous = panel.getAttribute(name);
      panel.setAttribute(name, value);
      undo.push(() => {
        if (previous === null) panel.removeAttribute(name);
        else panel.setAttribute(name, previous);
      });
    };
    const modal = options.modal ?? true;
    if (modal) {
      setAttribute('role', 'dialog');
      setAttribute('aria-modal', 'true');
    }
    if (options.ariaLabelledby)
      setAttribute('aria-labelledby', options.ariaLabelledby);
    else if (options.ariaLabel) setAttribute('aria-label', options.ariaLabel);
    if (modal && (options.inertBackground ?? true)) {
      const applied = applyInertBackground(
        panel,
        options.allowlist,
        options.boundary,
      );
      undo.push(() => {
        for (const element of applied) element.removeAttribute('inert');
      });
    }
    this.restore = () => {
      for (const step of undo.reverse()) step();
    };
    return true;
  }

  deactivate(): void {
    this.restore?.();
    this.restore = undefined;
  }

  hostDisconnected(): void {
    this.deactivate();
  }
}