import { type WordPlacement } from './word-layout-types.js';

export interface IndexedBox {
  key: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A quadtree over word boxes, so a point finds its word without testing every word. */
export class WordIndex {
  private readonly boxes: IndexedBox[] = [];
  private readonly children: WordIndex[] = [];
  constructor(
    private readonly left: number,
    private readonly top: number,
    private readonly right: number,
    private readonly bottom: number,
    private readonly depth = 0,
  ) {}

  /** Builds an index of placed words; `x` and `y` are the centre of each word. */
  static from(placements: Iterable<WordPlacement>): WordIndex {
    const boxes: IndexedBox[] = [];
    for (const p of placements)
      if (p.placed)
        boxes.push({
          key: p.key,
          left: p.x - p.width / 2,
          top: p.y - p.height / 2,
          right: p.x + p.width / 2,
          bottom: p.y + p.height / 2,
        });
    const left = Math.min(0, ...boxes.map((b) => b.left));
    const top = Math.min(0, ...boxes.map((b) => b.top));
    const right = Math.max(1, ...boxes.map((b) => b.right));
    const bottom = Math.max(1, ...boxes.map((b) => b.bottom));
    const index = new WordIndex(left, top, right, bottom);
    for (const box of boxes) index.insert(box);
    return index;
  }

  private insert(box: IndexedBox): void {
    if (this.children.length) {
      const inside = this.children.filter((c) => c.overlaps(box));
      if (inside.length === 1) return inside[0]!.insert(box);
      this.boxes.push(box);
      return;
    }
    this.boxes.push(box);
    if (this.boxes.length > 8 && this.depth < 8) this.split();
  }

  private overlaps(box: IndexedBox): boolean {
    return (
      box.left < this.right &&
      box.right > this.left &&
      box.top < this.bottom &&
      box.bottom > this.top
    );
  }

  private split(): void {
    const midX = (this.left + this.right) / 2;
    const midY = (this.top + this.bottom) / 2;
    const d = this.depth + 1;
    this.children.push(
      new WordIndex(this.left, this.top, midX, midY, d),
      new WordIndex(midX, this.top, this.right, midY, d),
      new WordIndex(this.left, midY, midX, this.bottom, d),
      new WordIndex(midX, midY, this.right, this.bottom, d),
    );
    const own = this.boxes.splice(0);
    for (const box of own) this.insert(box);
  }

  /** The key of the word under the point, or undefined. */
  queryPoint(x: number, y: number): string | undefined {
    for (const box of this.boxes)
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
        return box.key;
    for (const child of this.children)
      if (
        x >= child.left &&
        x <= child.right &&
        y >= child.top &&
        y <= child.bottom
      ) {
        const found = child.queryPoint(x, y);
        if (found) return found;
      }
    return undefined;
  }
}
