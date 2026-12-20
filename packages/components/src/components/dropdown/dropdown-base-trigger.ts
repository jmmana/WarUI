import { findItem } from './dropdown-model.js';
import { html, nothing } from 'lit';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { loadFeature } from '../../base/features.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseBody } from './dropdown-base-body.js';
import type * as Theming from './features/theming.js';

/** Trigger rendering, anchor and brand reports of the dropdown. */
export abstract class DropdownBaseTrigger extends DropdownBaseBody {
  protected override resolveAnchor(): Element | null {
    return (
      super.resolveAnchor() ??
      this.renderRoot.querySelector('[part~="trigger"]')
    );
  }


  /** The element that opens the panel, for menu bar movement. */
  triggerElement(): HTMLElement | null {
    return this.resolveAnchor() as HTMLElement | null;
  }


  /** The plain trigger slot, without the built-in button. */
  protected renderTriggerSlot(): unknown {
    return super.renderTrigger();
  }


  protected override renderTrigger(): unknown {
    const host = getDropdownHost(this);
    if (this.querySelector(':scope > [slot="trigger"]') || this.anchor)
      return super.renderTrigger();
    const label = this.getTriggerLabel();
    const toggle = this.renderToggle(label);
    if (!host.splitButton) return toggle;
    const last = findItem(host.source, host.lastAction || host.defaultAction);
    return html`<span part="split">
      <button
        type="button"
        part="main-action"
        ?disabled=${this.disabled}
        @click=${() => last && void this.activateItem(last)}
      >
        ${last?.label ?? label}
      </button>
      ${toggle}
    </span>`;
  }

  /** The text of the built-in trigger: custom render, selection, placeholder or heading. */
  private getTriggerLabel(): unknown {
    const host = getDropdownHost(this);
    const selected = host.source.filter((item) => host.isChecked(item));
    return host.triggerRender
      ? host.triggerRender(selected)
      : this.selectedLabel || host.placeholder || this.heading || 'Menu';
  }

  /** The built-in trigger button, with the arrow keys that open the panel. */
  private renderToggle(label: unknown): unknown {
    const host = getDropdownHost(this);
    return html`<button
      type="button"
      part="trigger"
      aria-haspopup=${this.pattern === 'listbox' ? 'listbox' : 'menu'}
      aria-expanded=${String(this.open)}
      aria-label=${host.splitButton ? 'More options' : nothing}
      ?disabled=${this.disabled || host.busy}
      aria-busy=${host.busy ? 'true' : nothing}
      title=${
        this.disabled && host.disabledReason ? host.disabledReason : nothing
      }
      @keydown=${(e: KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        host.initialFocus =
          e.key === 'ArrowUp'
            ? 'last'
            : host.initialFocus === 'last'
              ? 'first'
              : host.initialFocus;
        void this.show('keyboard');
      }}
    >
      ${host.splitButton ? nothing : label}
      ${
        host.triggerBadge
          ? html`<span part="badge">${host.triggerBadge}</span>`
          : nothing
      }
      <span aria-hidden="true">${host.busy ? '…' : '▾'}</span>
    </button>`;
  }

  /** Contrast report of the current `brand`, or the reason it is invalid. */
  async getBrandReport(): Promise<
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined
  > {
    return (await loadFeature<typeof Theming>(this, 'theming'))?.brandReport(
      this,
    );
  }


  /** Tokens written by `brand`, ready to paste into a stylesheet. */
  async getBrandTokensCss(): Promise<string> {
    return (
      (await loadFeature<typeof Theming>(this, 'theming'))?.brandTokensCss(
        this,
      ) ?? ''
    );
  }
}
