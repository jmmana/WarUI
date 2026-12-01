export type SingletonPolicy = 'replace' | 'stack' | 'block';

export interface CoordinatedPalette {
  readonly singleton: boolean;
  readonly singletonPolicy: SingletonPolicy;
  /** Called when another palette replaces this one. Must not restore focus to the page. */
  close(reason: 'replaced'): void;
  /** Called with true when a palette stacks above, false when this layer is on top again. */
  setInert(inert: boolean): void;
  /** Called when this layer becomes the top layer again after a stacked palette closes. */
  focusInput(): void;
}

/**
 * Coordinates open palettes in one document. The opening palette's
 * singletonPolicy decides what happens when another palette is already open.
 */
export class PaletteCoordinator {
  private readonly layers: CoordinatedPalette[] = [];

  /** The topmost open palette, or null. */
  get current(): CoordinatedPalette | null {
    return this.layers.at(-1) ?? null;
  }

  /** Call before opening. Returns false when the open is refused ('block'). */
  requestOpen(palette: CoordinatedPalette): boolean {
    if (this.layers.includes(palette)) return true;
    if (palette.singleton && this.layers.length > 0) {
      if (palette.singletonPolicy === 'block') return false;
      if (palette.singletonPolicy === 'replace') {
        let layer: CoordinatedPalette | undefined;
        while ((layer = this.layers.pop())) layer.close('replaced');
      } else {
        this.current?.setInert(true);
      }
    }
    this.layers.push(palette);
    return true;
  }

  /**
   * Call when a palette closes or is destroyed. Returns true when focus was
   * handed back to a lower layer's input, so the caller must skip restoring
   * focus to the page opener.
   */
  release(palette: CoordinatedPalette): boolean {
    const index = this.layers.indexOf(palette);
    if (index < 0) return false;
    const wasTop = index === this.layers.length - 1;
    this.layers.splice(index, 1);
    const next = this.current;
    if (!wasTop || !next) return false;
    next.setInert(false);
    next.focusInput();
    return true;
  }
}

const coordinators = new WeakMap<Document, PaletteCoordinator>();

/** Returns the coordinator for a document. */
export function coordinatorFor(doc: Document = document): PaletteCoordinator {
  let coordinator = coordinators.get(doc);
  if (!coordinator) {
    coordinator = new PaletteCoordinator();
    coordinators.set(doc, coordinator);
  }
  return coordinator;
}

/** Returns the topmost open palette of a document, or null. */
export function currentPalette(
  doc: Document = document,
): CoordinatedPalette | null {
  return coordinatorFor(doc).current;
}