import { type ReactiveControllerHost } from 'lit';

export type ControllerHost = HTMLElement & ReactiveControllerHost;

export function activeElement(root: Document | ShadowRoot): Element | null {
  let element = root.activeElement;
  while (element?.shadowRoot?.activeElement)
    element = element.shadowRoot.activeElement;
  return element;
}

export function canFocus(element: HTMLElement): boolean {
  if (element.matches(':disabled, [aria-disabled="true"]')) return false;
  let parent: HTMLElement | null = element;
  while (parent) {
    if (parent.hidden || parent.inert) return false;
    const style = parent.ownerDocument.defaultView?.getComputedStyle(parent);
    if (style?.display === 'none' || style?.visibility === 'hidden')
      return false;
    const root = parent.getRootNode();
    parent =
      parent.parentElement ??
      (root instanceof ShadowRoot && root.host instanceof HTMLElement
        ? root.host
        : null);
  }
  return true;
}
