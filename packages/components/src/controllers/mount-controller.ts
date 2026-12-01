import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

export type MountMode = 'lazy' | 'eager';

export interface MountOptions {
  /** Builds the palette root. Called once per mount. */
  create: () => HTMLElement;
  /** lazy (default) mounts on first show(); eager mounts when the host connects. */
  mode?: MountMode;
  /** Keep the closed palette in the DOM, hidden and inert. */
  keepMounted?: boolean;
  /** Portal target. Falls back to document.body when missing or detached. */
  container?: () => HTMLElement | null | undefined;
}

function setClosed(node: HTMLElement, closed: boolean): void {
  node.toggleAttribute('hidden', closed);
  node.toggleAttribute('inert', closed);
}

/** Creates, portals, hides and destroys the palette DOM. */
export class MountController implements ReactiveController {
  private node?: HTMLElement;
  private destroyed = false;
  private observer?: MutationObserver;
  private readonly cleanups = new Set<() => void>();

  constructor(
    private readonly host: ControllerHost,
    private readonly options: MountOptions,
  ) {
    host.addController(this);
  }

  get root(): HTMLElement | undefined {
    return this.node;
  }

  get isMounted(): boolean {
    return this.node !== undefined;
  }

  get isDestroyed(): boolean {
    return this.destroyed;
  }

  hostConnected(): void {
    if (this.options.mode === 'eager') this.mount();
  }

  hostDisconnected(): void {
    this.unmount();
  }

  /** Creates the DOM in its closed state. Returns undefined after destroy(). */
  mount(): HTMLElement | undefined {
    if (this.destroyed) return undefined;
    if (this.node) return this.node;
    const node = this.options.create();
    setClosed(node, true);
    this.attach(node);
    this.node = node;
    return node;
  }

  /** Mounts when needed and makes the palette reachable. */
  show(): HTMLElement | undefined {
    const node = this.mount();
    if (!node) return undefined;
    if (!node.isConnected) this.attach(node);
    setClosed(node, false);
    this.watch(node);
    return node;
  }

  /** Hides the palette, or removes it unless keepMounted is set. No-op after destroy(). */
  hide(): void {
    const node = this.node;
    if (!node) return;
    this.unwatch();
    if (this.options.keepMounted) setClosed(node, true);
    else this.unmount();
  }

  /** Registers work to run on destroy(), for example KeyboardShortcutController.destroy. */
  addCleanup(cleanup: () => void): () => void {
    if (this.destroyed) {
      cleanup();
      return () => undefined;
    }
    this.cleanups.add(cleanup);
    return () => {
      this.cleanups.delete(cleanup);
    };
  }

  /** Removes all DOM and runs cleanups. Safe to call repeatedly or mid-animation. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.unmount();
    const cleanups = [...this.cleanups];
    this.cleanups.clear();
    for (const cleanup of cleanups) cleanup();
  }

  private attach(node: HTMLElement): void {
    const container = this.options.container?.();
    (container?.isConnected ? container : this.host.ownerDocument.body).append(
      node,
    );
  }

  private unmount(): void {
    this.unwatch();
    this.node?.remove();
    this.node = undefined;
  }

  /** Re-attaches the palette to document.body if its container leaves the DOM while open. */
  private watch(node: HTMLElement): void {
    this.unwatch();
    this.observer = new MutationObserver(() => {
      if (this.node === node && !node.isConnected)
        this.host.ownerDocument.body.append(node);
    });
    this.observer.observe(this.host.ownerDocument, {
      childList: true,
      subtree: true,
    });
  }

  private unwatch(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }
}