import { type TemplateResult, nothing, html } from 'lit';
import type { WarMegaMenuLink, WarMegaMenuItem } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { renderPlainLink } from './mega-menu-failed-parts.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import { WarMegaMenuBaseKeyboard } from './mega-menu-base-keyboard.js';

/** Link and badge rendering of the mega menu. */
export abstract class WarMegaMenuBaseRenderLinks extends WarMegaMenuBaseKeyboard {
  // ----------------------------------------------------------- render

  override asText(): string[] {
    const host = getMegaMenuHost(this);
    return this.model.map(
      (item) =>
        `${host.textFor(item.label)}: ${host.linksOf(item)
          .map((l) => host.textFor(l.label))
          .join(', ')}`,
    );
  }
  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow Left / Right': this.text('megaKeyBar'),
      'Arrow Down': this.text('megaKeyOpen'),
      'Arrow keys in a panel': this.text('megaKeyPanel'),
      Letters: this.text('megaKeyType'),
      Escape: this.text('megaKeyClose'),
    };
  }
  private badge(
    value: string | number | undefined,
  ): TemplateResult | typeof nothing {
    return value === undefined || value === ''
      ? nothing
      : html`<span class="badge" part="badge">${value}</span>`;
  }
  private renderMenuLink(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    menuRole: boolean,
  ): TemplateResult {
    return hasFeatureFailed(this, 'panel')
      ? renderPlainLink(getMegaMenuHost(this), link)
      : (this.renderFeature('panel', 'link', link, item, menuRole) as TemplateResult);
  }
}
