import type { WarFeatureController } from '../../../base/features.js';
import type { WarDashboardLayout } from '../war-dashboard-layout.js';

const STATE =
  /:hover|:focus|aria-pressed|data-(dragging|resizing|selected|locked|invalid|focus-visible)|forced-colors|prefers-/;

/** The cascade layer a built-in rule belongs to. */
function getLayer(css: string): 'reset' | 'base' | 'theme' | 'state' {
  if (STATE.test(css)) return 'state';
  if (/^(:host|\.base\[data-theme)/.test(css)) return 'theme';
  return /^(button|\.sr-only|\.kit)/.test(css) ? 'reset' : 'base';
}

/** The same rules in `war.reset`, `war.base`, `war.theme` and `war.state`, in that order. */
export function getLayeredCss(
  rules: readonly string[],
  prefix: string,
): string {
  const names = ['reset', 'base', 'theme', 'state'] as const;
  const order = names.map((name) => `${prefix}.${name}`).join(', ');
  const blocks = names.map(
    (name) =>
      `@layer ${prefix}.${name} {${rules.filter((r) => getLayer(r) === name).join('\n')}}`,
  );
  return [`@layer ${order};`, ...blocks].join('\n');
}

/** Moves the built-in styles into layers, a nonce style tag or out of the element. */
class StylingController implements WarFeatureController {
  private readonly sources: CSSStyleSheet[] = [];
  private layered: CSSStyleSheet | undefined;
  private element: HTMLElement | undefined;
  private applied = '';

  constructor(private readonly host: WarDashboardLayout) {}

  hostUpdated(): void {
    const root = this.host.shadowRoot;
    if (!root || !('adoptedStyleSheets' in root)) return;
    // The token and custom theme sheets change at run time and stay adopted.
    const live = (this.host as unknown as { hostSheet?: CSSStyleSheet })
      .hostSheet;
    for (const sheet of root.adoptedStyleSheets)
      if (sheet !== live && sheet !== this.layered && isBuiltIn(sheet))
        if (!this.sources.includes(sheet)) this.sources.push(sheet);
    const { styleInjection: mode, cssLayer } = this.host;
    const prefix =
      cssLayer === false
        ? ''
        : String(cssLayer === true ? '' : cssLayer) || 'war';
    const key = [
      mode,
      prefix,
      this.host.styleNonce,
      this.host.styleHref,
      this.sources.length,
    ].join('|');
    if (key === this.applied) return;
    this.applied = key;
    this.apply(root, mode, prefix);
  }

  private apply(root: ShadowRoot, mode: string, prefix: string): void {
    const rules = this.sources.flatMap((sheet) =>
      [...sheet.cssRules].map((rule) => rule.cssText),
    );
    const layers = prefix !== '' && 'CSSLayerBlockRule' in globalThis;
    const css = layers ? getLayeredCss(rules, prefix) : rules.join('\n');
    const others = root.adoptedStyleSheets.filter(
      (s) => s !== this.layered && !this.sources.includes(s),
    );
    this.element?.remove();
    this.element = undefined;
    let own: CSSStyleSheet[] = [];
    if (mode === 'adopted') {
      if (layers) {
        this.layered ??= new CSSStyleSheet();
        this.layered.replaceSync(css);
        own = [this.layered];
      } else own = this.sources;
    } else this.element = this.createElement(mode, css);
    if (this.element) root.prepend(this.element);
    root.adoptedStyleSheets = [...own, ...others];
  }

  /** A `<style>` with the rules, or with `none` a link to the page's own file. */
  private createElement(mode: string, css: string): HTMLElement | undefined {
    const doc = this.host.ownerDocument;
    let element: HTMLElement;
    if (mode === 'style-tag') {
      element = doc.createElement('style');
      element.textContent = css;
    } else if (this.host.styleHref) {
      element = doc.createElement('link');
      element.setAttribute('rel', 'stylesheet');
      element.setAttribute('href', this.host.styleHref);
    } else return undefined;
    if (this.host.styleNonce) element.nonce = this.host.styleNonce;
    return element;
  }
}

/**
 * True for a stylesheet of the component itself. The sheets set at run time (forced
 * theme, custom theme) are one `:host` rule: a copy of them would outlive the theme.
 */
function isBuiltIn(sheet: CSSStyleSheet): boolean {
  const rules = [...sheet.cssRules];
  return (
    rules.length > 1 &&
    rules.some((r) => /:host|\.tile|\.base|\.kit/.test(r.cssText))
  );
}

/** Creates the controller that moves the built-in styles. */
export function createController(
  host: WarDashboardLayout,
): WarFeatureController {
  return new StylingController(host);
}
