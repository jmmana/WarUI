interface Layer {
  suspendTrap(): void;
  resumeTrap(): void;
}

export class OverlayStack {
  private readonly layers: Layer[] = [];

  get top(): Layer | undefined {
    return this.layers.at(-1);
  }

  push(layer: Layer): void {
    this.top?.suspendTrap();
    this.layers.push(layer);
    layer.resumeTrap();
  }

  remove(layer: Layer): void {
    const index = this.layers.indexOf(layer);
    if (index < 0) return;
    const wasTop = layer === this.top;
    layer.suspendTrap();
    this.layers.splice(index, 1);
    if (wasTop) this.top?.resumeTrap();
  }
}

const stacks = new WeakMap<Document, OverlayStack>();

export function stackFor(document: Document): OverlayStack {
  let stack = stacks.get(document);
  if (!stack) {
    stack = new OverlayStack();
    stacks.set(document, stack);
  }
  return stack;
}
