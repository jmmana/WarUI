import { Directive, type PartInfo, PartType, directive } from 'lit/directive.js';
import { nothing, type ElementPart } from 'lit';

class ObserveDirective extends Directive {
  private current: Element | null = null;
  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ELEMENT) throw new Error('observe() only works on elements');
  }
  render(...args: [ResizeObserver | null]) {
    void args;
    return nothing;
  }
  override update(part: ElementPart, [observer]: [ResizeObserver | null]) {
    const el = part.element;
    if (this.current !== el) {
      observer?.observe(el);
      this.current = el;
    }
    return nothing;
  }
}

export const observe = directive(ObserveDirective);
