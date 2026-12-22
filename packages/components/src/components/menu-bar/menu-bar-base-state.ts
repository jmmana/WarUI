import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { type WarPopoverFormatters, popoverFormatters, pseudo } from '../popover/popover-format.js';
import { logEvent } from '../../base/event-log.js';
import { getMenuBarHost } from './menu-bar-host.js';

/** Private state and text helpers shared by every part of the menu bar. */
export abstract class MenuBarBaseState extends WarElement {
  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];


  private readonly localize = new LocalizeController(this);

  private readonly widths = new Map<string, number>();

  private readonly counts: Record<string, number> = {};

  private defaults?: Record<string, boolean>;

  private previousFocus?: HTMLElement;

  private hoverTimer?: ReturnType<typeof setTimeout>;

  private recording?: (shortcut: string) => void;

  private lastScroll = 0;

  private renders = 0;


  /** @exception sync-public-contract: run by toCommands(), which returns the shortcut labels. */
  private get mac(): boolean {
    return /Mac|iPhone|iPad/.test(navigator.platform);
  }


  /**
   * Locale-aware helpers for the current language.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get format(): WarPopoverFormatters {
    const host = getMenuBarHost(this);
    return popoverFormatters(this.localize.locale, {
      numberingSystem: host.numberingSystem,
    });
  }


  /** Returns the localized message for a key, honoring overrides and pseudo-locale. @exception default-path */
  private text(key: string): string {
    const host = getMenuBarHost(this);
    const text = host.messages?.[key] ?? this.localize.message(key);
    return host.pseudoLocale ? pseudo(text) : text;
  }


  /** @exception sync-public-contract: run by execute(), which fires war-command before returning. */
  private fire(name: string, detail: unknown, cancelable = false): boolean {
    const host = getMenuBarHost(this);
    logEvent(this.eventLog, name, detail, host.clock ? host.clock() : Date.now());
    return this.emit(name, detail, { cancelable });
  }


  private lastPointer: 'touch' | 'pointer' = 'pointer';

  private swipe?: { x: number; y: number; edge: boolean; id: number };
}
