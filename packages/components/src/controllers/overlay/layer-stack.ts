export type BackdropMode = 'shared' | 'separate';
export type EscapeBehaviour = 'top-only' | 'all';
/**
 * `incremental` gives each layer `baseZIndex + depth * zIndexStep`.
 * `dom-order` gives every layer `baseZIndex`, so DOM order decides stacking.
 */
export type ZIndexStrategy = 'incremental' | 'dom-order';

export interface StackedLayer {
  /** Root element of the layer. It becomes inert while another layer is on top. */
  element: HTMLElement;
  /** The item that opened this layer. It receives focus when the layer closes. */
  opener?: HTMLElement;
  /** Receives focus when the layer opens. */
  initialFocus?: HTMLElement;
  /** Called after the layer leaves the stack. Hide or remove the element here. */
  onClose?: () => void;
}

export interface LayerStackOptions {
  /** `shared` renders one backdrop (bottom layer). Defaults to `shared`. */
  backdrop?: BackdropMode;
  /** `top-only` closes the top layer on Escape. Defaults to `top-only`. */
  escape?: EscapeBehaviour;
  /** Maximum number of open layers. Defaults to 3. */
  depthLimit?: number;
  zIndexStrategy?: ZIndexStrategy;
  baseZIndex?: number;
  zIndexStep?: number;
  /** Call `event.preventDefault()` to keep the layers open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Receives development warnings. Defaults to `console.warn`. */
  warn?: (message: string) => void;
}

type Settings = Required<Omit<LayerStackOptions, 'onEscapeKeyDown'>> &
  Pick<LayerStackOptions, 'onEscapeKeyDown'>;

const defaults: Settings = {
  backdrop: 'shared',
  escape: 'top-only',
  depthLimit: 3,
  zIndexStrategy: 'incremental',
  baseZIndex: 300,
  zIndexStep: 10,
  warn: (message) => console.warn(message),
};

/**
 * Orders nested palettes and dialogs. Only the top layer is interactive,
 * Escape is handled once, and layers close in top-down order.
 */
export class LayerStack {
  private readonly layers: StackedLayer[] = [];
  private settings: Settings = { ...defaults };

  constructor(
    private readonly document: Document,
    options: LayerStackOptions = {},
  ) {
    this.configure(options);
  }

  get depth(): number {
    return this.layers.length;
  }

  get top(): StackedLayer | undefined {
    return this.layers.at(-1);
  }

  /** Updates options and re-applies them to the layers that are already open. */
  configure(options: LayerStackOptions): void {
    const next = { ...this.settings } as Record<string, unknown>;
    for (const [key, value] of Object.entries(options)) {
      if (value !== undefined) next[key] = value;
    }
    this.settings = next as unknown as Settings;
    const limit = Number(this.settings.depthLimit);
    this.settings.depthLimit = Number.isFinite(limit)
      ? Math.max(1, Math.floor(limit))
      : defaults.depthLimit;
    this.layers.forEach((layer, index) => this.decorate(layer, index));
  }

  /** Opens a layer on top. Returns false when it is rejected. */
  open(layer: StackedLayer): boolean {
    if (this.layers.includes(layer)) return false;
    if (this.layers.length >= this.settings.depthLimit) {
      this.settings.warn(
        `WarUI layer stack: the depth limit of ${this.settings.depthLimit} was reached, so the layer was not opened.`,
      );
      return false;
    }
    const previous = this.top;
    if (previous) previous.element.inert = true;
    this.layers.push(layer);
    this.decorate(layer, this.layers.length - 1);
    if (this.layers.length === 1)
      this.document.addEventListener('keydown', this.onKey, true);
    layer.initialFocus?.focus();
    return true;
  }

  /** Closes a layer and every layer above it, top first. */
  close(layer: StackedLayer): boolean {
    const index = this.layers.indexOf(layer);
    if (index < 0) return false;
    this.closeFrom(index);
    return true;
  }

  closeTop(): boolean {
    const layer = this.top;
    return layer ? this.close(layer) : false;
  }

  closeAll(): void {
    this.closeFrom(0);
  }

  private decorate(layer: StackedLayer, index: number): void {
    const { element } = layer;
    const { zIndexStrategy, baseZIndex, zIndexStep, backdrop } = this.settings;
    const z =
      zIndexStrategy === 'incremental'
        ? baseZIndex + index * zIndexStep
        : baseZIndex;
    element.style.zIndex = String(z);
    element.style.setProperty('--war-cp-layer-z', String(z));
    element.dataset.warBackdrop =
      backdrop === 'separate' || index === 0 ? 'visible' : 'hidden';
    element.dataset.warLayerDepth = String(index);
  }

  private release(layer: StackedLayer): void {
    const { element } = layer;
    element.style.removeProperty('z-index');
    element.style.removeProperty('--war-cp-layer-z');
    delete element.dataset.warBackdrop;
    delete element.dataset.warLayerDepth;
  }

  private closeFrom(index: number): void {
    const failures: unknown[] = [];
    let opener: HTMLElement | undefined;
    while (this.layers.length > index) {
      const layer = this.layers.pop();
      if (!layer) break;
      this.release(layer);
      const next = this.top;
      if (next) next.element.inert = false;
      try {
        layer.onClose?.();
      } catch (error) {
        failures.push(error);
      }
      opener = layer.opener;
    }
    if (this.layers.length === 0)
      this.document.removeEventListener('keydown', this.onKey, true);
    if (opener?.isConnected) opener.focus();
    if (failures.length)
      throw new AggregateError(failures, 'WarUI layer cleanup failed');
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    this.settings.onEscapeKeyDown?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    this.closeFrom(this.settings.escape === 'all' ? 0 : this.layers.length - 1);
  };
}

const registry = new WeakMap<Document, Map<string, LayerStack>>();

/** Returns the shared stack for a layer group. Separate groups never interact. */
export function layerStackFor(
  document: Document,
  layerGroup = 'default',
  options?: LayerStackOptions,
): LayerStack {
  let groups = registry.get(document);
  if (!groups) {
    groups = new Map();
    registry.set(document, groups);
  }
  let stack = groups.get(layerGroup);
  if (!stack) {
    stack = new LayerStack(document, options);
    groups.set(layerGroup, stack);
  } else if (options) {
    stack.configure(options);
  }
  return stack;
}