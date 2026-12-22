/** Follows the rendered ancestry, including slots and shadow hosts. */
function parentOf(node: Element): Element | null {
  if (node.assignedSlot) return node.assignedSlot;
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  return root instanceof ShadowRoot ? root.host : null;
}

export class SeverityContext {
  private observer?: MutationObserver;
  private slots: HTMLSlotElement[] = [];
  private current?: string;

  constructor(
    private readonly element: HTMLElement,
    private readonly update: () => void,
  ) {}

  private readonly read = (): void => {
    this.detach();
    if (!this.element.isConnected) return;
    this.observer = new MutationObserver(this.read);
    this.observer.observe(this.element, {
      attributes: true,
      attributeFilter: ['slot'],
    });
    let next: string | undefined;
    for (
      let ancestor = parentOf(this.element);
      ancestor;
      ancestor = parentOf(ancestor)
    ) {
      this.observer.observe(ancestor, {
        attributes: true,
        attributeFilter: ['alert-severity', 'slot'],
      });
      if (ancestor instanceof HTMLSlotElement) {
        ancestor.addEventListener('slotchange', this.read);
        this.slots.push(ancestor);
      }
      next ??= ancestor.getAttribute('alert-severity')?.trim() || undefined;
    }
    if (next === this.current) return;
    this.current = next;
    this.update();
  };

  get value(): string | undefined {
    return this.current;
  }

  start(): void {
    if (!this.observer) this.read();
  }

  /** Ends the tour. */
  stop(): void {
    this.detach();
    this.current = undefined;
  }

  /** Stops observing and removes the slot listeners. */
  private detach(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    for (const slot of this.slots)
      slot.removeEventListener('slotchange', this.read);
    this.slots = [];
  }
}
