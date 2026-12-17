import { LocalizeController } from '../../controllers/localize-controller.js';
import { type WarWindowBounds, type WarWindowGuide } from './window-geometry.js';
import { type WarWindowState } from './window-types.js';
import { holdUpdates, releaseUpdates, diagnostics } from './window-state.js';
import { getWindowHost } from './window-host.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields, event emission and lifecycle members of the window. */
export class WindowStateBase extends WarElement {
  /** The last 50 events, kept only with `testHooks`. */
  readonly eventLog: { type: string; detail: unknown }[] = [];

  protected renders = 0;

  protected renderStart = 0;

  protected renderTime = 0;

  protected slowRenders = 0;

  protected everShown = false;

  protected held: (() => void) | null = null;

  protected holding = false;

  /** When the window was last opened. */
  openedAt: Date | null = null;

  /** Async close guard; resolving `false` keeps the window open. */
  beforeClose: (() => boolean | Promise<boolean>) | null = null;

  protected readonly i18n = new LocalizeController(this);

  protected shown = false;

  protected bounds: WarWindowBounds | null = null;

  protected restored: WarWindowBounds | null = null;

  protected appliedState: WarWindowState = 'normal';

  protected isActive = false;

  protected visible = false;

  protected loadState: 'idle' | 'loading' | 'ready' | 'error' = 'idle';

  protected loadToken = 0;

  protected content: Node[] = [];

  protected footerFilled = false;

  protected mode: 'move' | 'resize' | null = null;

  protected modeStart: WarWindowBounds | null = null;

  protected previewBox: WarWindowBounds | null = null;

  protected guides: WarWindowGuide[] = [];

  protected inerted: Element[] = [];

  protected returnFocus: HTMLElement | null = null;

  protected pending = false;

  protected transferring = false;

  protected asking = false;

  protected failure: unknown = null;

  protected frameError = false;

  protected frameLoading = false;

  protected timer: ReturnType<typeof setTimeout> | undefined;

  protected flashTimer: ReturnType<typeof setTimeout> | undefined;

  protected past: WarWindowBounds[] = [];

  protected future: WarWindowBounds[] = [];

  protected popup: Window | null = null;

  protected stats: Record<string, number> = {};

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (getWindowHost(this).testHooks) {
      this.eventLog.push({ type: `war-${name}`, detail });
      if (this.eventLog.length > 50) this.eventLog.shift();
    }
    return super.emit(name, detail, options);
  }

  /** Stops rendering until `releaseUpdates()`; changes are kept. */
  holdUpdates(): void { holdUpdates(getWindowHost(this)); }

  releaseUpdates(): void { releaseUpdates(getWindowHost(this)); }

  protected override async scheduleUpdate(): Promise<void> {
    if (this.holding)
      await new Promise<void>((resolve) => (this.held = resolve));
    void super.scheduleUpdate();
  }

  /** Local timings and warnings; nothing leaves the page. */
  diagnostics(): { renders: number; averageRenderMs: number; slowRenders: number; renderBudget: number; openWindows: number; } { return diagnostics(getWindowHost(this)); }
}
