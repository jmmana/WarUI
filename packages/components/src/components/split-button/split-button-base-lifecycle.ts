import type * as Actions from './features/actions.js';
import type * as Announce from './features/announce.js';
import type * as Persist from './features/persist.js';
import type * as Shortcut from './features/shortcut.js';
import { html, type PropertyValues } from 'lit';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem } from '../dropdown/dropdown-model.js';
import type { WarPopoverReason } from '../popover/war-popover.js';
import { asSplitButton, getSplitButtonHost } from './split-button-host.js';
import { track, failed, completed, declarative, runPrimary } from './split-button-actions.js';
import { triggerButton, focus, keys } from './split-button-focus.js';
import { spinner, renderTrigger, moreLabel } from './split-button-render.js';

/** Campos privados, ciclo de vida, overrides de `WarDropdown` y renderizado de `WarSplitButton`. */
export class SplitButtonBaseLifecycle extends WarDropdown {
  private observer?: MutationObserver;

  private declarativeCache?: WarDropdownItem[];

  override connectedCallback(): void {
    super.connectedCallback();
    const refresh = () => {
      getSplitButtonHost(this).declarativeCache = undefined;
      this.requestUpdate();
    };
    this.addEventListener('war-menu-item-change', refresh);
    this.disposables.add(() =>
      this.removeEventListener('war-menu-item-change', refresh),
    );
    if (typeof MutationObserver !== 'undefined') {
      getSplitButtonHost(this).observer = new MutationObserver(refresh);
      getSplitButtonHost(this).observer?.observe(this, { childList: true, characterData: true });
      this.disposables.add(() => getSplitButtonHost(this).observer?.disconnect());
    }
    const shortcut = (event: KeyboardEvent) => {
      if (
        !getSplitButtonHost(this).primaryShortcut ||
        !this.feature<typeof Shortcut>('shortcut')?.matches(asSplitButton(getSplitButtonHost(this)), event)
      )
        return;
      event.preventDefault();
      void getSplitButtonHost(this).runPrimary();
    };
    this.ownerDocument.addEventListener('keydown', shortcut);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', shortcut),
    );
    refresh();
  }

  /** Configuration problems worth fixing, with the render timings. */
  override diagnostics(): ReturnType<WarDropdown['diagnostics']> & {
    warnings: string[];
  } {
    const warnings: string[] = [];
    if (!this.label && !this.getAttribute('aria-label'))
      warnings.push('missing label');
    if (getSplitButtonHost(this).mode === 'button-only' && this.source.length)
      warnings.push('items are ignored in button-only mode');
    if (getSplitButtonHost(this).mode === 'dropdown-only' && getSplitButtonHost(this).primaryAction)
      warnings.push('primaryAction is ignored in dropdown-only mode');
    const ids = this.source.map((item) => item.id);
    if (new Set(ids).size !== ids.length) warnings.push('duplicate item ids');
    return { ...super.diagnostics(), warnings };
  }

  protected override get source(): readonly WarDropdownItem[] {
    const items = super.source;
    const all = items.length ? items : getSplitButtonHost(this).declarative();
    // Duplicate ids keep the first entry, so keys and focus stay unambiguous.
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.id) || item.hidden) return false;
      seen.add(item.id);
      return (
        this.feature<typeof Actions>('actions')?.visible(asSplitButton(getSplitButtonHost(this)), item) !== false
      );
    });
  }

  override async show(reason: WarPopoverReason = 'api'): Promise<boolean> {
    if (getSplitButtonHost(this).menuDisabled || getSplitButtonHost(this).menuLoading || getSplitButtonHost(this).mode === 'button-only') {
      this.fire('blocked', { reason: 'disabled' });
      return false;
    }
    return super.show(reason);
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const found = typeof item === 'string' ? findItem(this.source, item) : item;
    if (!found || found.disabled || found.children)
      return super.activateItem(item);
    const actions = this.feature<typeof Actions>('actions');
    try {
      if (actions && !(await actions.allow(asSplitButton(getSplitButtonHost(this)), found))) return;
    } catch (error) {
      getSplitButtonHost(this).failed(found.id, error);
      return;
    }
    actions?.promote(asSplitButton(getSplitButtonHost(this)), found);
    await super.activateItem(found);
    getSplitButtonHost(this).track('select', found.id);
    getSplitButtonHost(this).completed(found.id);
  }

  override async reposition(): Promise<void> {
    const panel = this.panel;
    const base = this.renderRoot.querySelector<HTMLElement>('[part~="base"]');
    if (panel && base && getSplitButtonHost(this).minMatchWidth)
      panel.style.minInlineSize = `${base.getBoundingClientRect().width}px`;
    await super.reposition();
    // `match-width` follows the whole control, not only the chevron.
    if (panel && base && this.matchWidth) {
      const width = `${base.getBoundingClientRect().width}px`;
      panel.style.inlineSize = width;
      panel.style.minInlineSize = width;
    }
  }

  protected override renderTrigger(): unknown { return renderTrigger(getSplitButtonHost(this)); }

  /** Accessible name of the menu button. */
  protected moreLabel(): string { return moreLabel(getSplitButtonHost(this)); }

  protected override renderBody(): unknown {
    return html`<slot name="menu-header"></slot>${super.renderBody()}<slot
        name="menu-footer"
      ></slot>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('animated') && !getSplitButtonHost(this).animated) this.transition = 'none';
    if (changed.has('persistSelectionKey') && getSplitButtonHost(this).persistSelectionKey)
      this.feature<typeof Persist>('persist')?.restore(asSplitButton(getSplitButtonHost(this)));
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('mode')) this.rebind();
    if (changed.has('selectedItemId') && getSplitButtonHost(this).selectedItemId) {
      this.feature<typeof Persist>('persist')?.save(asSplitButton(getSplitButtonHost(this)));
      this.feature<typeof Announce>('announce')?.selected(
        asSplitButton(getSplitButtonHost(this)),
        changed.get('selectedItemId'),
      );
    }
    if (changed.has('busy') && getSplitButtonHost(this).announceChanges && getSplitButtonHost(this).loadingLabel)
      getSplitButtonHost(this).spoken = this.busy ? getSplitButtonHost(this).loadingLabel : '';
    this.dataset['warOpen'] = String(this.open);
    this.dataset['warDisabled'] = String(this.disabled);
    this.dataset['warLoading'] = String(this.busy);
    this.dataset['warMode'] = getSplitButtonHost(this).mode;
    const trigger = getSplitButtonHost(this).triggerButton;
    const panel = this.panel;
    if (trigger && panel?.id) trigger.setAttribute('aria-controls', panel.id);
    if (changed.has('open') && changed.get('open') !== undefined) {
      const detail = { open: this.open };
      if (this.open) getSplitButtonHost(this).track('open', '');
      this.fire('toggle', detail);
      this.fire(this.open ? 'open' : 'close', detail);
    }
  }

  private readonly keys = (event: KeyboardEvent): void => keys(getSplitButtonHost(this), event);

  private spinner(): unknown { return spinner(getSplitButtonHost(this)); }
}
