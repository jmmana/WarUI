import { defineFeatures } from '../../base/features.js';
import { type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

import { anchorStyles } from './anchor-styles.js';

import './anchor-types.js';
import './anchor-messages.js';

import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseSourceProperties } from './anchor-base-source-properties.js';

/**
 * Table of contents that scrolls to sections and highlights the one being read.
 * Entries come from `items`, `war-anchor-link` children or the headings of
 * the content (`auto-discover`). `value` is the id of the active section.
 * @tag war-anchor
 * @slot header - Content above the list.
 * @slot footer - Content below the list.
 * @slot empty - Shown when there is no entry.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-change - The active section changed.
 * @fires {CustomEvent<string>} war-value-change - The new `value`, for two-way binding.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-active-change - Same as `war-change`.
 * @fires {CustomEvent<WarAnchorNavigateDetail>} war-navigate - A link was chosen; cancel it to route yourself.
 * @fires {CustomEvent<{count: number}>} war-ready - The first list was built.
 * @fires {CustomEvent<{id: string, error: string}>} war-error - A target is missing or loading failed.
 * @fires {CustomEvent<{type: string, id: string}>} war-interaction - Local usage record; nothing is sent.
 * @csspart nav - The landmark.
 * @csspart list - The list.
 * @csspart link - One link.
 * @csspart progress - Reading progress bar.
 */
export class WarAnchor extends AnchorBaseSourceProperties {
  static override styles: CSSResultGroup = [WarElement.styles, anchorStyles];

  /** Loaded on the first scroll to a section; `anchor/full` loads all. */
  static override features = defineFeatures({
    copy: { props: [], load: () => import('./features/copy.js') },
    list: { props: [], load: () => import('./features/list.js') },
    scroll: { props: [], load: () => import('./features/scroll.js') },
    discover: {
      props: { autoDiscover: false },
      load: () => import('./features/discover.js'),
    },
    remote: {
      props: { error: '', loading: false },
      load: () => import('./features/remote.js'),
    },
    progress: {
      props: { progress: false },
      load: () => import('./features/progress.js'),
    },
    top: { props: { backToTop: false }, load: () => import('./features/top.js') },
  });

  /** Registers the element under another prefix, for micro frontends. @exception sync-public-contract */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('anchor', class extends WarAnchor {}, {
      prefix,
      ...(registry ? { registry } : {}),
    });
  }

  /** Starts the discovery, the observers and the listeners when connected. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    const host = getAnchorHost(this);
    const refresh = () => this.refresh();
    this.addEventListener('war-anchor-link-change', refresh);
    const pop = () => {
      if (this.restoreScroll) void host.openHash();
    };
    const resize = () => host.applySchedule();
    host.view?.addEventListener('popstate', pop);
    host.view?.addEventListener('resize', resize);
    // A new language reformats numbers, dates and built-in texts.
    const language =
      typeof MutationObserver === 'undefined'
        ? undefined
        : new MutationObserver(() => this.requestUpdate());
    language?.observe(this, { attributeFilter: ['lang', 'dir'] });
    language?.observe(this.ownerDocument.documentElement, {
      attributeFilter: ['lang', 'dir'],
    });
    this.disposables.add(() => {
      this.removeEventListener('war-anchor-link-change', refresh);
      host.view?.removeEventListener('popstate', pop);
      host.view?.removeEventListener('resize', resize);
      language?.disconnect();
      host.applyValue();
    });
    host.applyRead();
    if (this.hasUpdated) host.applyAttach();
  }

  /** Scrolls to a section by id. With options or numbers it scrolls itself. */
  override scrollTo(options?: ScrollToOptions): void;

  override scrollTo(x: number, y: number): void;

  override scrollTo(id: string): void;

  /** Stays in the core because the public API reads scrollTo synchronously. @exception sync-public-contract */
  override scrollTo(first?: unknown, y?: number): void {
    if (typeof first === 'string') void this.goTo(first);
    else if (typeof first === 'number') super.scrollTo(first, y ?? 0);
    else super.scrollTo(first as ScrollToOptions);
  }

  /** Rediscovers the items when auto-discover or the selector change. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getAnchorHost(this);
    if (changed.has('autoDiscover') || changed.has('selector'))
      if (this.autoDiscover) host.applyDiscover();
  }

  /** Applies the offset and the value after each update. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getAnchorHost(this);
    if (changed.has('offsetTop'))
      this.style.setProperty('--war-anchor-offset-top', `${this.offsetTop}px`);
    if (changed.has('theme')) {
      if (this.theme !== 'auto') this.dataset['warTheme'] = this.theme;
      else if (changed.get('theme') !== undefined)
        delete this.dataset['warTheme'];
    }
    this.dataset['state'] = this.loading
      ? 'loading'
      : this.error
        ? 'error'
        : this.value
          ? 'active'
          : 'idle';
    if (
      host.ready &&
      ['container', 'observeMutations', 'autoDiscover', 'collapseBelow'].some(
        (key) => changed.has(key),
      )
    )
      host.applyAttach();
    if (changed.has('loadItems') && this.loadItems) void this.retry();
    if (
      changed.has('items') ||
      changed.has('rawItems') ||
      changed.has('container')
    ) {
      if (host.ready) host.applySchedule();
      if (this.strict) this.isValue();
    }
  }

  /** Reports an unknown value for the `updated` lifecycle callback in strict mode. @exception sync-public-contract */
  private isValue(): void {
    const host = getAnchorHost(this);
    const seen = new Set<string>();
    for (const { item } of this.entries()) {
      if (seen.has(item.id))
        host.emitValue('error', { id: item.id, error: 'duplicate id' });
      seen.add(item.id);
    }
    for (const id of this.diagnostics().missing)
      host.emitValue('error', { id, error: 'missing target' });
  }

  /** The list feature loads while rendering: wait for them too. */
  protected override getUpdateComplete(): Promise<boolean> {
    return this.getFeaturesSettled(super.getUpdateComplete());
  }

  /** Starts the discovery one task later, when later sections exist. @exception default-path */
  protected override firstUpdated(): void {
    const host = getAnchorHost(this);
    // Sections that follow the list in the markup exist one task later.
    host.timer = setTimeout(() => {
      host.timer = undefined;
      if (!this.isConnected) return;
      host.applyAttach();
      host.ready = true;
      if (this.autoDiscover) this.refresh();
      if (this.strict) this.isValue();
      this.measure();
      void host.openHash();
      host.emitValue('ready', { count: this.entries().length });
    });
  }
}

defineWarElement('anchor', WarAnchor);

export { type WarAnchorBehavior, type WarAnchorEasing, type WarAnchorHistoryMode, type WarAnchorRouterMode, type WarAnchorDuplicatePolicy, type WarAnchorOrientation, type WarAnchorVariant, type WarAnchorSize, type WarAnchorDensity, type WarAnchorIndicator, type WarAnchorTheme, type WarAnchorMotion, type WarAnchorPlural, type WarAnchorAdapter, type WarAnchorChangeDetail, type WarAnchorNavigateDetail, type WarAnchorState } from './anchor-types.js';
export { type WarAnchorMessages } from './anchor-messages.js';
export { getWarAnchorDriver as warAnchorDriver } from './anchor-driver.js';
