import type { DiagramViewportState } from './viewport.js';

export class DiagramViewportHistory {
  private entries: DiagramViewportState[] = [];
  private cursor = -1;
  private readonly limit: number;

  constructor(limit = 30) {
    if (!Number.isInteger(limit) || limit < 1)
      throw new RangeError('Viewport history limit must be a positive integer.');
    this.limit = limit;
  }

  get canGoBack(): boolean {
    return this.cursor > 0;
  }

  get canGoForward(): boolean {
    return this.cursor >= 0 && this.cursor < this.entries.length - 1;
  }

  record(viewport: DiagramViewportState): void {
    const previous = this.entries[this.cursor];
    if (
      previous &&
      previous.x === viewport.x &&
      previous.y === viewport.y &&
      previous.zoom === viewport.zoom &&
      previous.width === viewport.width &&
      previous.height === viewport.height
    ) return;
    this.entries = this.entries.slice(0, this.cursor + 1);
    this.entries.push({ ...viewport });
    if (this.entries.length > this.limit) this.entries.shift();
    this.cursor = this.entries.length - 1;
  }

  back(): DiagramViewportState | undefined {
    if (!this.canGoBack) return undefined;
    this.cursor -= 1;
    return { ...this.entries[this.cursor]! };
  }

  forward(): DiagramViewportState | undefined {
    if (!this.canGoForward) return undefined;
    this.cursor += 1;
    return { ...this.entries[this.cursor]! };
  }

  clear(): void {
    this.entries = [];
    this.cursor = -1;
  }
}

export function createDiagramViewportHistory(limit?: number): DiagramViewportHistory {
  return new DiagramViewportHistory(limit);
}
