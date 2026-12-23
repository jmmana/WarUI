import type { WarMenuBarItem, WarMenuBarState } from './menu-bar-types.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseCommands } from './menu-bar-base-commands.js';

/** Persistence, shortcuts, state and diagnostics API of the menu bar. */
export abstract class MenuBarBaseApi extends MenuBarBaseCommands {
  /**
   * Local counts of commands. Nothing is sent anywhere.
   * @exception sync-public-contract: returns the counts to the caller of getStats().
   */
  getStats(): Record<string, number> {
    const host = getMenuBarHost(this);
    return { ...host.counts };
  }


  /** @exception sync-public-contract: run by completed() inside execute(), which saves before returning. */
  private persist(): void {
    const host = getMenuBarHost(this);
    if (!host.persistKey) return;
    const state = Object.fromEntries(
      host.walk()
        .filter(({ item }) => item.type === 'checkbox' || item.type === 'radio')
        .map(({ item }) => [item.id, !!item.checked]),
    );
    try {
      localStorage.setItem(
        `war-menu-bar:${host.persistKey}`,
        JSON.stringify(state),
      );
    } catch {
      /* storage disabled */
    }
  }


  /** @exception sync-public-contract: run by reset(), which restores the choices before returning. */
  private apply(state: Record<string, boolean>): void {
    const host = getMenuBarHost(this);
    for (const { item } of host.walk())
      if (item.id in state) item.checked = state[item.id]!;
    this.requestUpdate();
  }


  /** @exception sync-public-contract: reset() and execute() right after the first render must see the saved choices and initial states. */
  private restore(): void {
    const host = getMenuBarHost(this);
    if (!host.persistKey || host.defaults) return;
    host.defaults = Object.fromEntries(
      host.walk()
        .filter(({ item }) => item.type === 'checkbox' || item.type === 'radio')
        .map(({ item }) => [item.id, !!item.checked]),
    );
    try {
      const saved = localStorage.getItem(`war-menu-bar:${host.persistKey}`);
      if (saved) this.apply(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      /* storage disabled or corrupt */
    }
  }


  /**
   * Forgets saved choices and returns to the initial check states.
   * @exception sync-public-contract: callers read the check states right after reset().
   */
  reset(): void {
    const host = getMenuBarHost(this);
    try {
      localStorage.removeItem(`war-menu-bar:${host.persistKey}`);
    } catch {
      /* storage disabled */
    }
    if (host.defaults) this.apply(host.defaults);
  }


  /**
   * The menu definition without functions.
   * @exception sync-public-contract: returns the definition to the caller of toJson().
   */
  toJson(): string {
    const host = getMenuBarHost(this);
    return JSON.stringify(host.items ?? []);
  }


  /**
   * Replaces the menu with a definition produced by `toJson`.
   * @exception sync-public-contract: returns whether the JSON was applied.
   */
  fromJson(json: string): boolean {
    const host = getMenuBarHost(this);
    try {
      const items = JSON.parse(json) as unknown;
      if (!Array.isArray(items)) throw new TypeError('not a list');
      host.items = items as WarMenuBarItem[];
      host.error = '';
      return true;
    } catch (error) {
      host.error = String(error);
      return false;
    }
  }


  /**
   * Resolves with the next key combination and assigns it to the item.
   * @exception sync-public-contract: a key pressed right after recordShortcut() must be recorded.
   */
  recordShortcut(id: string): Promise<string> {
    const host = getMenuBarHost(this);
    return new Promise((done) => {
      host.recording = (shortcut) => {
        host.customShortcuts = { ...host.customShortcuts, [id]: shortcut };
        host.fire('shortcut-change', { id, shortcut });
        done(shortcut);
      };
    });
  }


  /** @exception sync-public-contract: returns the state to the caller of getState(). */
  getState(): WarMenuBarState {
    const host = getMenuBarHost(this);
    const { shown, rest } = host.split();
    return {
      open: host.opened,
      focused: host.focused,
      visible: shown.map((item) => item.id),
      overflow: rest.map((item) => item.id),
      collapsed: host.narrow,
      current: shown.find((item) => host.isCurrent(item))?.id ?? '',
    };
  }


  /**
   * Plain-text outline of the whole menu.
   * @exception sync-public-contract: returns the outline to the caller of describe().
   */
  describe(): string {
    const host = getMenuBarHost(this);
    return host.walk()
      .filter(({ item }) => item.label)
      .map(({ item, trail }) => [...trail, item.label].join(' › '))
      .join('; ');
  }


  /** @exception sync-public-contract: returns the counters to the caller of diagnostics(). */
  diagnostics(): { renders: number; menus: number; items: number } {
    const host = getMenuBarHost(this);
    return {
      renders: host.renders,
      menus: this.renderRoot.querySelectorAll('war-context-menu').length,
      items: host.walk().length,
    };
  }


  /**
   * The current value of every public style token.
   * @exception sync-public-contract: returns the tokens to the caller of exportTokens().
   */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      [
        'background',
        'color',
        'border-color',
        'gap',
        'padding',
        'radius',
        'item-height',
        'highlight',
        'font-size',
        'font-scale',
        'z-index',
        'menu-background',
      ].map((name) => [
        `--war-menu-bar-${name}`,
        style.getPropertyValue(`--war-menu-bar-${name}`).trim(),
      ]),
    );
  }


  /** @exception sync-public-contract: destroy() removes the element before returning. */
  destroy(): void {
    this.remove();
  }
}
