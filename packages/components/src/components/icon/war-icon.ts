import { html, nothing, svg } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { getIcon } from './icon-registry.js';
import { getIconSize, type WarIconSize } from './icon-size.js';
import { iconStyles } from './icon-styles.js';

export type { WarIconSize } from './icon-size.js';

/**
 * A stroked icon in the colour of the surrounding text. Import
 * `@warlockcode/warui/components/icon/icons/<name>` to have it at once;
 * otherwise it loads the first time its name is used.
 *
 * Tokens: `--war-icon-size` (default 1.5rem), `--war-icon-size-sm|md|lg|xl`
 * and `--war-icon-stroke-width` (default 1.75).
 * @tag war-icon
 *
 * @csspart svg - The drawing.
 */
export class WarIcon extends WarElement {
  static override styles = [WarElement.styles, iconStyles];

  static override properties = {
    name: { type: String, reflect: true },
    size: { type: String },
    label: { type: String },
  };

  declare name: string;
  /** `sm` (16), `md` (20), `lg` (24), `xl` (48) or a number of pixels. */
  declare size: WarIconSize;
  /** Accessible name; without it the icon is decorative. */
  declare label: string;

  #pending: Promise<void> | undefined;

  constructor() {
    super();
    this.name = '';
    this.size = '';
    this.label = '';
  }

  /** Loading starts after a render, so it never runs on the server. */
  protected override updated(changed: Map<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has('name') && this.name && !getIcon(this.name))
      this.#pending = this.#loadMissingIcon(this.name);
  }

  protected override async getUpdateComplete(): Promise<boolean> {
    const done = await super.getUpdateComplete();
    if (!this.#pending) return done;
    await this.#pending;
    return super.getUpdateComplete();
  }

  /** Loads the glyph of a name that no import has registered. */
  async #loadMissingIcon(name: string): Promise<void> {
    try {
      const { loadIcon } = await import('./icon-load.js');
      if (!(await loadIcon(name)))
        devWarn('war-icon', `there is no icon named "${name}".`);
    } catch {
      devWarn('war-icon', `the icon "${name}" failed to load.`);
    }
    this.requestUpdate();
  }

  override render() {
    const glyph = getIcon(this.name);
    const label = this.label?.trim();
    const box = this.size ? getIconSize(this.size).css : '';
    return html`<svg
      part="svg"
      class=${glyph?.directional ? 'directional' : nothing}
      style=${box ? `inline-size:${box};block-size:${box}` : nothing}
      viewBox="0 0 24 24"
      role=${label ? 'img' : nothing}
      aria-label=${label || nothing}
      aria-hidden=${label ? nothing : 'true'}
      focusable="false"
    >
      ${glyph ? svg`<path d=${glyph.path}></path>` : nothing}
    </svg>`;
  }
}

defineWarElement('icon', WarIcon);

declare global {
  interface HTMLElementTagNameMap {
    'war-icon': WarIcon;
  }
}
