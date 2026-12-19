import { lastRenderMs, firstUpdated, report, retry, fire } from './tabs-lifecycle.js';
import { getTabsHost } from './tabs-host.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type Tab, type Edit } from './tabs-types.js';
import { watchLocale } from '../../base/locale-watch.js';
import { watchSize } from './tabs-constants.js';
import { panels, panel, source, tabs, current, find, enabled } from './tabs-model.js';
import { type WarTabsItem, type WarTabsCause, type WarTabsChangeDetail } from './types.js';
import { detail, select, choose, commit, apply, reset, back, history, step, next, previous, reachable, complete, focusTab } from './tabs-selection.js';
import { resolvedLocale, text, pseudo, setMessages, shortLabel, meta } from './tabs-locale.js';
import { values } from './tabs-forms.js';
import { type Message } from '@warlockcode/warui-core';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the tabs. */
export class TabsBaseBehavior1 extends WarElement {
  /** Duration of the last update in milliseconds. */
  get lastRenderMs(): number { return lastRenderMs(getTabsHost(this)); }

  protected renderMs = 0;

  protected readonly live = new LiveRegionController(this);

  protected readonly seen = new Set<string>();

  protected readonly cloned = new Map<
    string,
    { template: HTMLTemplateElement; nodes: ChildNode[] }
  >();

  protected readonly unloadTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  protected readonly scrolls = new Map<string, number>();

  protected readonly shared = new Map<string, unknown>();

  protected readonly closed: { item: Tab; index: number }[] = [];

  protected readonly past: string[] = [];

  protected readonly undos: Edit[] = [];

  protected readonly redos: Edit[] = [];

  protected readonly stats = new Map<string, number>();

  protected readonly eventLog: { name: string; detail: unknown }[] = [];

  protected readonly problems: string[] = [];

  protected readonly added = new Set<string>();

  protected observer?: MutationObserver;

  protected pressTimer?: ReturnType<typeof setTimeout>;

  protected dragged = '';

  protected lastValue = '';

  protected lastSummary = '';

  protected paused = false;

  protected started = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver === 'function') {
      this.observer = new MutationObserver(() => this.requestUpdate());
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributeFilter: ['slot', 'data-label', 'data-disabled'],
      });
      this.disposables.add(() => this.observer?.disconnect());
    }
    this.toggleAttribute(
      'nested',
      !!this.parentElement?.closest(this.localName),
    );
    const view = this.ownerDocument.defaultView;
    const listen = (
      target: EventTarget,
      type: string,
      listener: (event: Event) => void,
    ) => {
      target.addEventListener(type, listener);
      this.disposables.add(() => target.removeEventListener(type, listener));
    };
    listen(this, 'keydown', (event) => getTabsHost(this).onShortcut(event as KeyboardEvent));
    listen(this, 'war-panel-state', (event) => getTabsHost(this).onPanelState(event));
    if (view) {
      listen(view, 'popstate', () => getTabsHost(this).readAddress());
      listen(view, 'hashchange', () => getTabsHost(this).readAddress());
      listen(view, 'beforeunload', (event) => {
        if (getTabsHost(this).warnUnsaved && getTabsHost(this).dirtyTabs().length) event.preventDefault();
      });
      listen(view, 'scroll', () => getTabsHost(this).checkStuck());
    }
    this.disposables.add(
      watchLocale(this, () => {
        this.requestUpdate();
        this.emit('localechange', { locale: this.resolvedLocale() });
      }),
    );
    this.disposables.add(watchSize(this, (width) => getTabsHost(this).resize(width)));
    this.disposables.add(() => {
      for (const timer of this.unloadTimers.values()) clearTimeout(timer);
      this.unloadTimers.clear();
      clearTimeout(this.pressTimer);
    });
  }

  protected override firstUpdated(): void { firstUpdated(getTabsHost(this)); }

  protected panels(): HTMLElement[] { return panels(getTabsHost(this)); }

  protected panel(value: string): HTMLElement | undefined { return panel(getTabsHost(this), value); }

  protected source(): WarTabsItem[] { return source(getTabsHost(this)); }

  /** Every tab with a text key, before windowing. */
  protected tabs(): Tab[] { return tabs(getTabsHost(this)); }

  protected current(): string { return current(getTabsHost(this)); }

  protected find(value: string): Tab | undefined { return find(getTabsHost(this), value); }

  protected enabled(): Tab[] { return enabled(getTabsHost(this)); }

  protected report(source: string, error: unknown): void { report(getTabsHost(this), source, error); }

  /** Clears reported errors and renders again. */
  retry(value?: string): void { retry(getTabsHost(this), value); }

  protected fire(name: string, detail: unknown, options: { cancelable?: boolean } = {},): boolean { return fire(getTabsHost(this), name, detail, options); }

  protected resolvedLocale(): string { return resolvedLocale(getTabsHost(this)); }

  protected pseudo(text: string): string { return pseudo(getTabsHost(this), text); }

  protected text(key: string, values: Record<string, string | number> = {},): string { return text(getTabsHost(this), key, values); }

  /** Replaces built-in texts. */
  setMessages(messages: Record<string, Message>): void { setMessages(getTabsHost(this), messages); }

  protected shortLabel(label: string): string { return shortLabel(getTabsHost(this), label); }

  protected meta(tab: Tab): string[] { return meta(getTabsHost(this), tab); }

  /** Selects a tab from code. Invalid values are ignored. */
  select(value: string): void { select(getTabsHost(this), value); }

  protected choose(value: string, cause: WarTabsCause): void { choose(getTabsHost(this), value, cause); }

  protected detail(value: string, previousValue: string, cause: WarTabsCause,): WarTabsChangeDetail { return detail(getTabsHost(this), value, previousValue, cause); }

  protected commit(detail: WarTabsChangeDetail): void { commit(getTabsHost(this), detail); }

  protected apply(value: string, cause: WarTabsCause): void { apply(getTabsHost(this), value, cause); }

  /** Returns to the default tab. */
  reset(): void { reset(getTabsHost(this)); }

  /** Returns to the tab shown before. */
  back(): void { back(getTabsHost(this)); }

  /** Recently shown tabs, oldest first. */
  get history(): readonly string[] { return history(getTabsHost(this)); }

  protected step(offset: number): void { step(getTabsHost(this), offset); }

  /** Selects the following tab. */
  next(): void { next(getTabsHost(this)); }

  /** Selects the preceding tab. */
  previous(): void { previous(getTabsHost(this)); }

  protected reachable(value: string): boolean { return reachable(getTabsHost(this), value); }

  /** Marks a step as done. */
  complete(value: string, completed = true): void { complete(getTabsHost(this), value, completed); }

  /** Moves focus to a tab. */
  focusTab(value: string): void { focusTab(getTabsHost(this), value); }
}
