const SVG_NS = 'http://www.w3.org/2000/svg';
const registries = new WeakMap<Document, Map<string, WarButtonIconRegistry>>();

export interface WarButtonSpriteIcon {
  path: string;
  viewBox?: string;
}

/** One registry per document/namespace; never touches the DOM at module import. */
export class WarButtonIconRegistry {
  private readonly definitions = new Map<string, WarButtonSpriteIcon>();
  private sprite: SVGSVGElement | undefined;

  static forDocument(
    doc: Document,
    namespace = 'war-button',
  ): WarButtonIconRegistry {
    let byName = registries.get(doc);
    if (!byName) {
      byName = new Map();
      registries.set(doc, byName);
    }
    let registry = byName.get(namespace);
    if (!registry) {
      registry = new WarButtonIconRegistry(doc, namespace);
      byName.set(namespace, registry);
    }
    return registry;
  }

  private constructor(
    private readonly doc: Document,
    private readonly namespace: string,
  ) {
    if (!/^[a-z][a-z0-9_-]*$/iu.test(namespace))
      throw new Error('Invalid sprite namespace');
  }

  registerIcons(icons: Readonly<Record<string, WarButtonSpriteIcon>>): void {
    for (const [name, definition] of Object.entries(icons)) {
      if (!/^[a-z][a-z0-9_-]*$/iu.test(name))
        throw new Error('Invalid icon name');
      const previous = this.definitions.get(name);
      if (
        previous &&
        (previous.path !== definition.path ||
          previous.viewBox !== definition.viewBox)
      )
        throw new Error(`Conflicting icon: ${name}`);
      if (previous) continue;
      this.definitions.set(name, { ...definition });
      if (this.sprite) this.sprite.append(this.symbol(name, definition));
    }
  }

  private symbol(
    name: string,
    definition: WarButtonSpriteIcon,
  ): SVGSymbolElement {
    const symbol = this.doc.createElementNS(SVG_NS, 'symbol');
    symbol.id = `${this.namespace}-${name}`;
    symbol.setAttribute('viewBox', definition.viewBox ?? '0 0 24 24');
    const path = this.doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', definition.path);
    path.setAttribute('fill', 'currentColor');
    symbol.append(path);
    return symbol;
  }

  /** Pass an explicit SSR/document root when body is not yet available. */
  mount(root: Element = this.doc.body): SVGSVGElement {
    if (!this.sprite) {
      this.sprite = this.doc.createElementNS(SVG_NS, 'svg');
      this.sprite.setAttribute('aria-hidden', 'true');
      this.sprite.setAttribute('focusable', 'false');
      this.sprite.setAttribute('width', '0');
      this.sprite.setAttribute('height', '0');
      this.sprite.dataset.warButtonSprite = this.namespace;
      for (const [name, definition] of this.definitions)
        this.sprite.append(this.symbol(name, definition));
    }
    if (!this.sprite.isConnected) root.append(this.sprite);
    return this.sprite;
  }

  iconRef(
    name: string,
    options: { external?: string; warn?: (message: string) => void } = {},
  ): SVGSVGElement {
    const definition = this.definitions.get(name);
    if (!definition) throw new Error(`Unknown icon: ${name}`);
    let prefix = '';
    if (options.external) {
      const url = new URL(options.external, this.doc.baseURI);
      if (
        url.origin === new URL(this.doc.baseURI).origin &&
        /^https?:$/u.test(url.protocol)
      ) {
        url.hash = '';
        prefix = url.href;
      } else
        options.warn?.(
          'Cross-origin sprite rejected; using the local definition.',
        );
    }
    if (!prefix) this.mount();
    const icon = this.doc.createElementNS(SVG_NS, 'svg');
    icon.setAttribute('viewBox', definition.viewBox ?? '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    const use = this.doc.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `${prefix}#${this.namespace}-${name}`);
    icon.append(use);
    return icon;
  }
}
