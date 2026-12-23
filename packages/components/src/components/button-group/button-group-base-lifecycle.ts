import { getOpenedMenu, getOverflowedButtons, openMenuSource, closeMenu } from './button-group-menu.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import {
  getButtonGroupElement,
  getButtonGroupHost,
} from './button-group-host.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { closeAll } from './button-group-update-hooks.js';
import { warButtonGroupTestHooks } from './button-group-reliability.js';
import type { WarButtonGroup } from './war-button-group.js';
import { ButtonGroupLocaleBase } from './button-group-base-locale.js';
import { getActiveClock } from './button-group-metrics.js';
import { applyReleaseObservers, syncObservers, applyRestoreFocusIfInside } from './button-group-error-recovery.js';
import { syncTheme, syncStates } from './button-group-theme-sync.js';
import { measure, applyRelease } from './button-group-overflow-fit.js';

/** Holds the menu state, connect, disconnect and event emitting of the button group. */
export class ButtonGroupLifecycleBase extends ButtonGroupLocaleBase {
  protected static readonly instances = new Set<WarButtonGroup>();

  /** Which menu is open, if any. */
  get openedMenu(): WarButtonGroupMenu | null {
    return getOpenedMenu(getButtonGroupHost(this));
  }

  /** Buttons currently moved into the overflow menu. */
  get overflowedButtons(): readonly HTMLElement[] {
    return getOverflowedButtons(getButtonGroupHost(this));
  }

  /** Opens a menu without moving focus. Returns false when canceled or unavailable. */
  showMenu(source: WarButtonGroupMenu): boolean {
    return openMenuSource(getButtonGroupHost(this), source);
  }

  /** Closes the open menu without moving focus. */
  hideMenu(): void {
    closeMenu(getButtonGroupHost(this));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    ButtonGroupLifecycleBase.instances.add(getButtonGroupElement(this));
    this.disposables.add(() =>
      ButtonGroupLifecycleBase.instances.delete(getButtonGroupElement(this)),
    );
    this.applyPartsReady();
    if (typeof MutationObserver === 'function') {
      const docEl = this.computeDocEl();
      if (docEl) {
        const themeObserver = new MutationObserver((records) => {
          if (records.every((record) => record.target === this)) return;
          syncTheme(getButtonGroupHost(this));
          this.requestUpdate();
        });
        themeObserver.observe(docEl, {
          attributes: true,
          subtree: true,
          attributeFilter: [
            'data-theme',
            'data-war-theme',
            'data-density',
            'data-war-density',
          ],
        });
        this.disposables.add(() => themeObserver.disconnect());
      }
    }
    this.computeWin();
    if (!this.nonce) {
      const attrNonce = this.getAttribute('nonce');
      if (attrNonce) this.nonce = attrNonce;
    }
    this.disposables.add(() => {
      this.cspShadowDisposer?.();
      this.cspShadowDisposer = undefined;
      this.cspLightDisposer?.();
      this.cspLightDisposer = undefined;
    });
    this.disposables.add(() => closeAll(getButtonGroupHost(this)));
  }

  /** Computes doc el for connectedCallback. */
  private computeDocEl() {
    this.observer = new MutationObserver(() => {
      if (!this.mutatingOptions) this.contentVersion++;
    });
    this.observer.observe(this, {
      attributes: true,
      subtree: true,
      attributeFilter: [
        'badge',
        'badge-label',
        'tooltip',
        'target',
        'href',
        'loading',
        'disabled',
        'soft-disabled',
        'value',
        'shortcut',
        'hidden',
        'data-date',
        'data-relative-date',
        'data-number',
        'data-amount',
        'data-percent',
        'data-currency',
        'data-unit',
      ],
    });
    this.disposables.add(() => this.observer?.disconnect());
    this.hostObserver = new MutationObserver(() => this.contentVersion++);
    this.hostObserver.observe(this, {
      attributes: true,
      attributeFilter: [
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'title',
        'role',
      ],
    });
    this.disposables.add(() => this.hostObserver?.disconnect());
    const docEl = this.ownerDocument.documentElement;
    return docEl;
  }

  /** Computes win for connectedCallback. */
  private computeWin() {
    const win = this.ownerDocument.defaultView;
    if (win) {
      const onViewport = (): void => {
        measure(getButtonGroupHost(this), this.getBoundingClientRect().width);
      };
      win.addEventListener('resize', onViewport);
      win.addEventListener('orientationchange', onViewport);
      win.visualViewport?.addEventListener('resize', onViewport);
      this.disposables.add(() => {
        win.removeEventListener('resize', onViewport);
        win.removeEventListener('orientationchange', onViewport);
        win.visualViewport?.removeEventListener('resize', onViewport);
      });
    }
    this.addEventListener('keydown', getButtonGroupHost(this).onGroupKey);
    this.disposables.add(() => this.removeEventListener('keydown', getButtonGroupHost(this).onGroupKey)
    );
    const onEnter = (): void => {
      this.stateHovered = true;
      syncStates(getButtonGroupHost(this));
    };
    const onLeave = (): void => {
      this.stateHovered = false;
      syncStates(getButtonGroupHost(this));
    };
    this.addEventListener('pointerenter', onEnter);
    this.addEventListener('pointerleave', onLeave);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', onEnter);
      this.removeEventListener('pointerleave', onLeave);
    });
    const mql = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)'
    );
    if (mql && typeof mql.addEventListener === 'function') {
      const onScheme = (): void => {
        if (!this.theme || this.theme === 'auto') this.requestUpdate();
      };
      mql.addEventListener('change', onScheme);
      this.disposables.add(() => mql.removeEventListener('change', onScheme));
    }
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
  }

  /** Applies parts ready for connectedCallback. */
  private applyPartsReady() {
    this.partsReady = !this.lazyParts;
    this.addEventListener('keydown', getButtonGroupHost(this).onPanelKey);
    this.disposables.add(() => this.removeEventListener('keydown', getButtonGroupHost(this).onPanelKey)
    );
    this.addEventListener('keydown', getButtonGroupHost(this).onGroupKeyDown);
    this.disposables.add(() => this.removeEventListener(
      'keydown',
      getButtonGroupHost(this).onGroupKeyDown
    )
    );
    this.addEventListener('click', getButtonGroupHost(this).onClick);
    this.disposables.add(() => this.removeEventListener('click', getButtonGroupHost(this).onClick)
    );
    this.disposables.add(() => getActiveClock(getButtonGroupHost(this)).clearTimeout(this.feedbackTimer)
    );
    syncObservers(getButtonGroupHost(this));
    this.disposables.add(() => applyReleaseObservers(getButtonGroupHost(this)));
    this.disposables.add(() => this.closeDisposer?.());
    this.addEventListener('click', getButtonGroupHost(this).onCapture, true);
    this.disposables.add(() => this.removeEventListener(
      'click',
      getButtonGroupHost(this).onCapture,
      true
    )
    );
    for (const name of [
      'pointerover',
      'pointerout',
      'focusin',
      'focusout',
      'pointerdown',
      'keydown',
      'keyup',
      'contextmenu',
    ] as const) {
      const handler = getButtonGroupHost(this).onInteraction;
      this.addEventListener(name, handler);
      this.disposables.add(() => this.removeEventListener(name, handler));
    }
  }

  override disconnectedCallback(): void {
    applyRestoreFocusIfInside(getButtonGroupHost(this));
    super.disconnectedCallback();
    for (const button of this.known) applyRelease(getButtonGroupHost(this), button);
    this.known.clear();
    this.lastObservedSize = undefined;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (warButtonGroupTestHooks.enabled) {
      this.eventsRing.push({
        type: `war-${name}`,
        detail,
        at: getActiveClock(getButtonGroupHost(this)).now(),
      });
    }
    return super.emit(name, detail, options);
  }
}
