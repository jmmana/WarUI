import { WarResultPage } from './war-result-page.js';
import { ICON_SIZES } from './result-page-values.js';
import { themes } from '@warlockcode/warui-themes';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseActions } from './result-page-base-actions.js';

/** Theme tokens and stylesheet handling of the result page. */
export abstract class ResultPageBaseStyling extends ResultPageBaseActions {
  /** Rebuilds the sheets in the current document; allowed by a strict CSP. */
  private restyle(root: ShadowRoot): void {
    const view = this.ownerDocument.defaultView;
    if (!view?.CSSStyleSheet) return;
    root.adoptedStyleSheets = (
      this.constructor as typeof WarResultPage
    ).elementStyles.map((style) => {
      const sheet = new view.CSSStyleSheet();
      sheet.replaceSync('cssText' in style ? style.cssText : '');
      return sheet;
    });
  }


  /** Set through CSSOM, so a strict CSP never sees a `style` attribute. @exception default-path */
  private applyStyles(): void {
    const host = getResultPageHost(this);
    const base = this.renderRoot.querySelector<HTMLElement>('.base');
    if (!base) return;
    const size = ICON_SIZES[host.iconSize] ?? host.iconSize;
    const next: Record<string, string> = {
      ...this.themeStyles(),
      ...(host.gap ? { '--war-resu-gap': host.gap } : {}),
      ...(host.maxWidth ? { '--war-resu-max-width': host.maxWidth } : {}),
      ...(size ? { '--war-resu-icon-size': size } : {}),
    };
    for (const name of host.applied)
      if (!(name in next)) base.style.removeProperty(name);
    for (const [name, value] of Object.entries(next))
      base.style.setProperty(name, value);
    host.applied = Object.keys(next);
  }


  /** Returns the color variables of the theme, resolving auto from the color scheme. @exception default-path */
  private themeStyles(): Record<string, string> {
    const host = getResultPageHost(this);
    let name: string = host.theme;
    if (name === 'auto')
      name = this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches
        ? 'dark'
        : 'light';
    const colors = (themes as Record<string, Record<string, string>>)[name];
    if (!colors) return {};
    return {
      ...Object.fromEntries(
        Object.entries(colors).map(([key, value]) => [
          `--war-color-${key}`,
          value,
        ]),
      ),
      color: 'var(--war-resu-color, var(--war-color-on-surface))',
      background: 'var(--war-resu-background, var(--war-color-surface))',
    };
  }
}
