import type { PropertyValues } from 'lit';
import type * as Container from './features/container.js';
import type * as Dividers from './features/dividers.js';
import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { subscribeStackLocales } from './stack-i18n.js';
import { enumOr } from '../../base/variants.js';
import { EQUALIZE_MODES, OVERFLOWS, normalizeTheme, normalizeDividerStyle } from './stack-geometry.js';
import { DIVIDER_INSETS, STACK_VARIANTS } from './stack-types.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseObservers } from './stack-base-observers.js';

/** Connection and update lifecycle of the stack. */
export abstract class WarStackBaseLifecycle extends WarStackBaseObservers {
  /** Syncs direction isolation, items and observers after an update. */
  protected override updated(changed: PropertyValues<this>): void {
    const host = getStackHost(this);
    super.updated(changed);
    if (changed.has('isolateBidi'))
      this.toggleAttribute('data-war-no-isolate', this.isolateBidi === false);
    // The first render is covered by connectedCallback; only later changes refresh.
    if (
      changed.get('ariaRole') !== undefined ||
      changed.get('isolateBidi') !== undefined
    )
      host.updateItems(false);
    if (this.isConnected && this.responsiveBasis !== host.observedBasis)
      host.syncContainer();
    // Covers the first update after the feature loads.
    else this.feature<typeof Container>('container')?.syncContainerObserver(host);
    const dividers = this.feature<typeof Dividers>('dividers');
    dividers?.setDividedItems(host);
    dividers?.measureDividers(host);
    host.syncLayoutObserver();
  }
  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getStackHost(this);
    super.connectedCallback();
    this.handleLocaleChanges();
    host.syncThemeAttributes();
    const view = this.ownerDocument.defaultView;
    host.syncContainer();
    if (!view) return;
    this.watchViewport(view);
    host.updateItems(false);
    this.handleContentChanges();
    this.watchAncestors(view);
  }
  /** Re-renders when the locale, `lang` or `dir` changes; wires the keyboard handler. */
  private handleLocaleChanges(): void {
    const host = getStackHost(this);
    // `lang` / `dir` changes on the host or an ancestor only render again:
    // the children are light DOM, so their state and focus are untouched.
    const onLocaleChange = (): void => {
      host.localeStamp += 1;
      host.updateItems(false);
    };
    this.disposables.add(watchLocale(this, onLocaleChange));
    this.disposables.add(WarUIConfig.subscribe(onLocaleChange));
    this.disposables.add(subscribeStackLocales(onLocaleChange));
    this.addEventListener('keydown', host.onKeydown);
    this.disposables.add(() =>
      this.removeEventListener('keydown', host.onKeydown),
    );
  }
  /** Tracks the window width. */
  private watchViewport(view: Window): void {
    const host = getStackHost(this);
    host.windowWidth = view.innerWidth;
    const onResize = (): void => {
      host.windowWidth = view.innerWidth;
    };
    view.addEventListener('resize', onResize);
    this.disposables.add(() => view.removeEventListener('resize', onResize));
  }
  /** Refreshes the items when children or relevant attributes change. */
  private handleContentChanges(): void {
    const host = getStackHost(this);
    const observer = new MutationObserver(() =>
      queueMicrotask(() => host.updateItems()),
    );
    observer.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden', 'style', 'data-war-keep'],
    });
    this.disposables.add(() => observer.disconnect());
  }
  /** Follows theme, density and colour-scheme changes of the ancestors. */
  private watchAncestors(view: Window): void {
    const host = getStackHost(this);
    // Theme and density follow the ancestors: watch the attributes that carry them.
    const ancestors = new MutationObserver(() => {
      host.syncThemeAttributes();
      this.requestUpdate();
    });
    for (const element of host.ancestorElements())
      ancestors.observe(element, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'density', 'data-war-density'],
      });
    this.disposables.add(() => ancestors.disconnect());
    const scheme = view.matchMedia?.('(prefers-color-scheme: dark)');
    if (scheme?.addEventListener) {
      const onScheme = (): void => this.requestUpdate();
      scheme.addEventListener('change', onScheme);
      this.disposables.add(() =>
        scheme.removeEventListener('change', onScheme),
      );
    }
    this.disposables.add(() => {
      try {
        host.layoutObserver?.disconnect();
      } catch {
        /* nothing left to release */
      }
      host.layoutObserver = null;
    });
  }
  /** Normalises enumerated properties before an update. */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getStackHost(this);
    if (changed.has('equalize'))
      this.equalize = enumOr(this.equalize, EQUALIZE_MODES, 'none');
    if (changed.has('overflow'))
      this.overflow = enumOr(this.overflow, OVERFLOWS, 'visible');
    if (changed.has('dividerInset'))
      this.dividerInset = enumOr(this.dividerInset, DIVIDER_INSETS, 'none');
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, STACK_VARIANTS, 'plain');
    if (changed.has('theme')) this.theme = normalizeTheme(this.theme) ?? 'auto';
    if (changed.has('dividerStyle'))
      this.dividerStyle = normalizeDividerStyle(this.dividerStyle) ?? 'solid';
    host.syncThemeAttributes();
  }
}
