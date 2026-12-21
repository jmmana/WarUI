import type { PropertyValues } from 'lit';
import { enumOr, WAR_SIZES, WAR_TONES, WAR_APPEARANCES, WAR_SHAPES } from '../../base/variants.js';
import { TOGGLE_THEMES, TOGGLE_VARIANTS, TOGGLE_COLORS, TOGGLE_ALIGNS } from './toggle-button-visual-styles.js';
import { getInheritedDensity } from './toggle-button-inherit.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseCommit } from './toggle-button-base-commit.js';

/** Update lifecycle of the toggle button. */
export abstract class WarToggleButtonBaseLifecycle extends WarToggleButtonBaseCommit {
  /** Reacts to property changes before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getToggleButtonHost(this);
    const focused = this.renderRoot.querySelector('[part~=base]');
    try {
      host.refocus = !!focused && this.shadowRoot?.activeElement === focused;
    } catch {
      host.refocus = false;
    }
    if (!host.initialized) {
      host.initialized = true;
      if (!host.controlled) host.write(this.defaultPressed);
    } else if (
      changed.has('defaultPressed') &&
      !host.controlled &&
      !host.interacted
    ) {
      host.write(this.defaultPressed);
    }
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('theme') && this.theme !== undefined)
      this.theme = enumOr(this.theme, TOGGLE_THEMES, undefined);
    if (changed.has('variant') && this.variant !== undefined)
      this.variant = enumOr(this.variant, TOGGLE_VARIANTS, undefined);
    if (changed.has('color') && this.color !== undefined)
      this.color = enumOr(this.color, TOGGLE_COLORS, undefined);
    if (changed.has('align') && this.align !== undefined)
      this.align = enumOr(this.align, TOGGLE_ALIGNS, undefined);
    const density = this.density ?? getInheritedDensity(this);
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
    if (changed.has('shape') && this.shape !== undefined)
      this.shape = enumOr(this.shape, WAR_SHAPES, undefined);
  }
  /** Syncs flags and form value after each render. @exception default-path */
  protected override updated(): void {
    const host = getToggleButtonHost(this);
    host.syncFlags();
    host.syncForm();
    host.emitStateAnnouncement();
    host.warnUnlabelled();
    const base = this.renderRoot.querySelector<HTMLElement>('[part~=base]');
    if (host.refocus && base && this.shadowRoot?.activeElement !== base)
      base.focus({ preventScroll: true });
    host.refocus = false;
  }
  /** Moves light-DOM content into the label on first render. @exception default-path */
  protected override firstUpdated(): void {
    const host = getToggleButtonHost(this);
    const own = Array.from(this.childNodes)
      .filter((n) => !(n instanceof Element && n.hasAttribute('slot')))
      .map((n) => n.textContent ?? '')
      .join('')
      .trim();
    if (own && own !== host.slotText) host.slotText = own;
  }
}
