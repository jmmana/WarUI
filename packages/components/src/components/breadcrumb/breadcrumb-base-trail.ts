import { type WarBreadcrumbItem } from './breadcrumb-types.js';
import { getStructuredData, getTitle } from './breadcrumb-seo.js';
import { getBreadcrumbElement, getBreadcrumbGroups, getBreadcrumbHost } from './breadcrumb-host.js';
import { applyVisit, getHistoryState, canGoUp, isExternal, applyNavigation, openParent, handlePopState } from './breadcrumb-navigation.js';
import { loadPersistedTrail } from './breadcrumb-persistence.js';
import { saveTrail } from './breadcrumb-data.js';
import { getPathText, handleCopyPath, applyFavorite } from './breadcrumb-tools.js';
import { openEditor } from './breadcrumb-editor.js';
import { handleEntryChoice, handleMenuKeydown, getMenuWindow } from './breadcrumb-menu-actions.js';
import { safeHref } from '../icon-button/icon-sanitizer.js';
import { applySectionScroll } from './breadcrumb-sections.js';
import { applyPush, applyReplaceLast, getTrail, applyHydration, getItems, computeTrail } from './breadcrumb-trail.js';
import { staticTrailHtml } from './breadcrumb-extras.js';
import { setExpanded, handleCollapseTrail } from './breadcrumb-collapse.js';
import { handleListKeydown } from './breadcrumb-keyboard.js';
import { WarElement } from '../../base/war-element.js';
import type { WarBreadcrumb } from './war-breadcrumb.js';

/** Holds the trail model, navigation, history, persistence, collapsed menu, editor and keyboard handling of the breadcrumb. */
export class BreadcrumbTrailBase extends WarElement {
  private model: readonly WarBreadcrumbItem[] = [];

  private readonly labelCache = new Map<string, string>();

  private readonly pending = new Set<string>();

  private resolverVersion = 0;

  private historyIndex: number | undefined;

  private visited: readonly WarBreadcrumbItem[] = [];

  private originalTitle: string | undefined;

  private static readonly groups = new Map<string, Set<WarBreadcrumb>>();

  private groupName = '';

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const host = getBreadcrumbHost(this);
    const proceed = super.emit(name, detail, options);
    const alias = host.eventMap?.[name];
    if (alias)
      this.dispatchEvent(
        new CustomEvent(alias, { detail, bubbles: true, composed: true }),
      );
    if (name !== 'breadcrumb-interaction') {
      try {
        host.hooks?.[name]?.(detail);
      } catch {
        /* a hook must not break navigation */
      }
      if (host.interaction)
        super.emit('breadcrumb-interaction', { type: name, detail });
    }
    return proceed;
  }

  /** Schema.org BreadcrumbList that matches the visible steps. */
  getStructuredData(): Record<string, unknown> { return getStructuredData(getBreadcrumbHost(this)); }

  /** The document title the trail produces with the template. */
  getTitle(): string { return getTitle(getBreadcrumbHost(this)); }

  /** Adds a page to the history type of trail. */
  visit(item: WarBreadcrumbItem): void { applyVisit(getBreadcrumbHost(this), item); }

  /** Loads the saved trail for `persist-key`; false when nothing is saved. */
  restore(): boolean { return loadPersistedTrail(getBreadcrumbHost(this)); }

  private syncDocument(): void {
    const host = getBreadcrumbHost(this);
    if (host.syncTitle) {
      this.originalTitle ??= document.title;
      document.title = this.getTitle();
    } else if (this.originalTitle !== undefined) {
      document.title = this.originalTitle;
      this.originalTitle = undefined;
    }
    const existing = this.querySelector(
      ':scope > script[data-war-breadcrumb-jsonld]',
    );
    if (host.jsonLd) {
      const script = existing ?? document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-war-breadcrumb-jsonld', '');
      script.textContent = JSON.stringify(this.getStructuredData());
      if (!existing) this.append(script);
    } else existing?.remove();
    if (host.linkGroup !== this.groupName) {
      getBreadcrumbGroups(this).get(this.groupName)?.delete(getBreadcrumbElement(this));
      this.groupName = host.linkGroup;
      if (host.linkGroup) {
        const set = getBreadcrumbGroups(this).get(host.linkGroup) ?? new Set();
        set.add(getBreadcrumbElement(this));
        getBreadcrumbGroups(this).set(host.linkGroup, set);
      }
    }
    if (host.persistKey && this.model.length)
      saveTrail(host.storage, host.persistKey, this.model);
  }

  private menu:
    | {
        key: string;
        entries: WarBreadcrumbItem[];
        loading: boolean;
        error: boolean;
        query: string;
      }
    | undefined;

  private isEditing = false;

  private draft = '';

  private suggestionList: string[] = [];

  private isCopied = false;

  private isHelpOpen = false;

  private dropOver = -1;

  private contextFor = -1;

  /** The text shown while editing, and the one copied. */
  get pathText(): string { return getPathText(getBreadcrumbHost(this)); }

  /** Copies the path to the clipboard in the chosen format. */
  async copyPath(format: 'text' | 'url' | 'markdown' = getBreadcrumbHost(this).copyFormat,): Promise<boolean> { return handleCopyPath(getBreadcrumbHost(this), format); }

  /** Stars the current path. */
  addFavorite(): void { applyFavorite(getBreadcrumbHost(this)); }

  /** Switches the trail to a text field with the path. */
  startEdit(): void { openEditor(getBreadcrumbHost(this)); }

  private handleEntryChoice(event: MouseEvent, entry: WarBreadcrumbItem, index: number,): void { handleEntryChoice(getBreadcrumbHost(this), event, entry, index); }

  private handleMenuKeydown(event: KeyboardEvent): void { handleMenuKeydown(getBreadcrumbHost(this), event); }

  private readonly prefetched = new Set<string>();

  private sectionCleanup: (() => void) | undefined;

  private sectionKey = '';

  /** State stored by the last history entry the trail pushed or received. */
  get historyState(): { breadcrumbIndex: number } | undefined { return getHistoryState(getBreadcrumbHost(this)); }

  /** True when the current step has a parent to go up to. */
  get canGoUp(): boolean { return canGoUp(getBreadcrumbHost(this)); }

  /** True when the step points to another origin. */
  isExternal(item: WarBreadcrumbItem): boolean { return isExternal(getBreadcrumbHost(this), item); }

  private async applyGo(item: WarBreadcrumbItem, index: number): Promise<boolean> {
    const host = getBreadcrumbHost(this);
    const href = safeHref(item.href);
    const detail = { item, index, href };
    if (host.beforeNavigate) {
      host.guardPending = true;
      let isAllowed = false;
      try {
        isAllowed = (await host.beforeNavigate!(detail)) !== false;
      } catch {
        isAllowed = false;
      }
      host.guardPending = false;
      if (!isAllowed) {
        this.emit('breadcrumb-navigate-blocked', detail);
        return false;
      }
    }
    host.currentIndex = index;
    if (host.trailType === 'history') this.visit(item);
    if (host.syncSelection && item.id !== undefined) {
      host.currentId = item.id;
      for (const peer of getBreadcrumbGroups(this).get(host.linkGroup) ?? [])
        if (peer !== getBreadcrumbElement(this)) peer.currentId = item.id;
    }
    if (host.syncHistory) {
      try {
        history.pushState({ breadcrumbIndex: index }, '');
        this.historyIndex = index;
      } catch {
        /* history can be unavailable */
      }
    }
    if (host.sectionTrail) applySectionScroll(getBreadcrumbHost(this), item);
    host.router?.(href, item);
    this.emit('breadcrumb-navigate', detail);
    return true;
  }

  /** Moves to the step with this index or id, firing the same events as a click. */
  async navigateTo(target: number | string): Promise<boolean> { return applyNavigation(getBreadcrumbHost(this), target); }

  /** Goes to the parent of the current step; false at the root. */
  goUp(): Promise<boolean> { return openParent(getBreadcrumbHost(this)); }

  /** Adds a step at the end and makes it current. */
  push(item: WarBreadcrumbItem): void { applyPush(getBreadcrumbHost(this), item); }

  /** Replaces the last step. */
  replaceLast(item: WarBreadcrumbItem): void { applyReplaceLast(getBreadcrumbHost(this), item); }

  /** A copy of the steps now shown. */
  getTrail(): WarBreadcrumbItem[] { return getTrail(getBreadcrumbHost(this)); }

  private getMenuWindow(total: number): { start: number; end: number } { return getMenuWindow(getBreadcrumbHost(this), total); }

  /** Reads server-rendered children into items. */
  hydrate(): void { applyHydration(getBreadcrumbHost(this)); }

  /** Markup for server rendering. */
  static renderStatic(
    items: readonly WarBreadcrumbItem[],
    label?: string,
  ): string {
    return staticTrailHtml(items, label);
  }

  /** Test hook: copies of the rendered items. */
  getItems(): WarBreadcrumbItem[] { return getItems(getBreadcrumbHost(this)); }

  private isMenuOpen = false;

  private readonly handlePopState = (event: PopStateEvent): void => handlePopState(getBreadcrumbHost(this), event);

  private setExpanded(expanded: boolean): void { setExpanded(getBreadcrumbHost(this), expanded); }

  /** Collapses the trail again after an expand. */
  collapseTrail(): void { handleCollapseTrail(getBreadcrumbHost(this)); }

  private readonly handleListKeydown = (event: KeyboardEvent): void => handleListKeydown(getBreadcrumbHost(this), event);

  private lastAnnounced = '';

  private get trail(): readonly WarBreadcrumbItem[] { return computeTrail(getBreadcrumbHost(this)); }
}
