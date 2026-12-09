import { css, html, nothing, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../copy-button/war-copy-button.js';
import {
  checkImage,
  parseMarkdown,
  safeLink,
  type Block,
  type Inline,
} from './markdown-core.js';

export type WarChatUrlKind = 'link' | 'image';

const markdownStyles = css`
  :host {
    display: block;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  :host > :first-child,
  [part='content'] > :first-child {
    margin-block-start: 0;
  }
  [part='content'] > :last-child {
    margin-block-end: 0;
  }
  p,
  ul,
  ol,
  blockquote,
  table,
  [part='code-block'] {
    margin-block: var(--war-space-sm, 0.5rem);
  }
  blockquote {
    margin-inline: 0;
    padding-inline-start: var(--war-space-md, 1rem);
    border-inline-start: 3px solid var(--war-color-border, currentColor);
    color: var(--war-color-on-surface-muted, inherit);
  }
  a {
    color: var(--war-color-primary, inherit);
  }
  a[aria-disabled='true'] {
    text-decoration: none;
    color: inherit;
  }
  code {
    font-family: var(--war-font-family-mono, monospace);
    font-size: 0.9em;
    padding: 0 0.25em;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  [part='code-block'] {
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    overflow: hidden;
  }
  [part='code-header'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-sm, 0.5rem);
    padding: 0 var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-sm, 0.875rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  pre {
    margin: 0;
    padding: var(--war-space-sm, 0.5rem);
    overflow-x: auto;
  }
  pre code {
    padding: 0;
    background: none;
  }
  [part='table-wrap'] {
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
  }
  th,
  td {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
  }
  [part='blocked-image'] {
    display: inline-flex;
    gap: var(--war-space-sm, 0.5rem);
    align-items: center;
    padding: 0 var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) dashed
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
  }
  img {
    max-inline-size: 100%;
  }
  hr {
    border: 0;
    border-block-start: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
  }
`;

/**
 * Safe, streaming-tolerant markdown view (CHAT-A04-F01, F02, F04, F09, F10). Standalone element.
 * Markdown becomes DOM through Lit templates, never `innerHTML`; raw HTML stays text.
 * @tag war-chat-markdown
 * @attr streaming - Source is still arriving: unfinished constructs render closed.
 * @attr incomplete-link-mode - `text | disabled-link` for an unfinished `[text](`.
 * @attr link-target - `target` of links (default `_blank`, with `noopener noreferrer`).
 * @attr link-base - Base URL for relative links; unset renders relative links as text.
 * @attr heading-offset - Added to heading levels, capped at h6 (default 2: `#` becomes h3).
 * @attr allow-data-images - Allow `data:` png, jpeg and webp images.
 * @fires war-chat-link-click - Cancelable, detail `{ href, text }`.
 * @fires war-chat-content-blocked - Detail `{ kind, url, reason }`.
 * @fires war-chat-code-copy - Detail `{ text, language }`.
 * @csspart content
 * @csspart code-block
 * @csspart code-header
 * @csspart blocked-image
 */
export class WarChatMarkdown extends WarElement {
  static override styles = [WarElement.styles, markdownStyles];
  static override properties = {
    source: { type: String },
    streaming: { type: Boolean, reflect: true },
    incompleteLinkMode: { attribute: 'incomplete-link-mode' },
    linkTarget: { attribute: 'link-target' },
    linkBase: { attribute: 'link-base' },
    headingOffset: { type: Number, attribute: 'heading-offset' },
    allowedProtocols: { attribute: false },
    allowedImageOrigins: { attribute: false },
    allowDataImages: { type: Boolean, attribute: 'allow-data-images' },
    urlTransform: { attribute: false },
    renderMarkdown: { attribute: false },
    copyLabel: { attribute: 'copy-label' },
    loadImageLabel: { attribute: 'load-image-label' },
    loaded: { state: true },
  };
  declare source: string;
  declare streaming: boolean;
  declare incompleteLinkMode: 'text' | 'disabled-link';
  declare linkTarget: string;
  declare linkBase: string;
  declare headingOffset: number;
  declare allowedProtocols: string[] | undefined;
  declare allowedImageOrigins: string[];
  declare allowDataImages: boolean;
  declare urlTransform:
    | ((url: string, kind: WarChatUrlKind) => string | null | undefined)
    | undefined;
  /** Replaces the built-in renderer; receives the source and returns a template or node. */
  declare renderMarkdown:
    ((source: string) => TemplateResult | Node | string) | undefined;
  declare copyLabel: string;
  declare loadImageLabel: string;
  declare loaded: Set<string>;

  constructor() {
    super();
    this.source = '';
    this.streaming = false;
    this.incompleteLinkMode = 'text';
    this.linkTarget = '_blank';
    this.linkBase = '';
    this.headingOffset = 2;
    this.allowedProtocols = undefined;
    this.allowedImageOrigins = [];
    this.allowDataImages = false;
    this.urlTransform = undefined;
    this.renderMarkdown = undefined;
    this.copyLabel = 'Copy';
    this.loadImageLabel = 'Load image';
    this.loaded = new Set();
  }

  #url(url: string, kind: WarChatUrlKind): string | null {
    if (!this.urlTransform) return url;
    const next = this.urlTransform(url, kind);
    return typeof next === 'string' ? next : null;
  }

  #blocked(kind: WarChatUrlKind, url: string, reason: string) {
    this.emit('chat-content-blocked', { kind, url, reason });
  }

  #inline(nodes: Inline[]): unknown[] {
    return nodes.map((n) => {
      switch (n.t) {
        case 'text':
          return n.text;
        case 'strong':
          return html`<strong>${this.#inline(n.children)}</strong>`;
        case 'em':
          return html`<em>${this.#inline(n.children)}</em>`;
        case 'del':
          return html`<del>${this.#inline(n.children)}</del>`;
        case 'code':
          return html`<code>${n.text}</code>`;
        case 'link':
          return this.#link(n);
        case 'image':
          return this.#image(n.src, n.alt);
      }
    });
  }

  #link(n: Extract<Inline, { t: 'link' }>) {
    const children = this.#inline(n.children);
    if (n.disabled) return html`<a aria-disabled="true">${children}</a>`;
    const transformed = this.#url(n.href, 'link');
    const href =
      transformed === null
        ? null
        : safeLink(transformed, {
            allowedProtocols: this.allowedProtocols,
            linkBase: this.linkBase || undefined,
          });
    if (!href) {
      this.#blocked('link', n.href, 'protocol');
      return html`<span>${children}</span>`;
    }
    return html`<a
      href=${href}
      target=${this.linkTarget}
      rel="noopener noreferrer nofollow"
      @click=${(event: Event) => this.#click(event, href, n)}
      >${children}</a
    >`;
  }

  #click(event: Event, href: string, n: Extract<Inline, { t: 'link' }>) {
    const text = (event.currentTarget as HTMLElement).textContent ?? '';
    void n;
    if (!this.emit('chat-link-click', { href, text }, { cancelable: true }))
      event.preventDefault();
  }

  #image(src: string, alt: string) {
    const transformed = this.#url(src, 'image');
    const verdict =
      transformed === null
        ? ({ ok: false, reason: 'invalid' } as const)
        : checkImage(transformed, {
            allowedImageOrigins: this.allowedImageOrigins,
            allowDataImages: this.allowDataImages,
            linkBase: this.linkBase || undefined,
          });
    if (verdict.ok)
      return html`<img
        src=${verdict.src}
        alt=${alt}
        loading="lazy"
        referrerpolicy="no-referrer"
      />`;
    if (this.loaded.has(src) && transformed && /^https?:/i.test(transformed))
      return html`<img
        src=${transformed}
        alt=${alt}
        loading="lazy"
        referrerpolicy="no-referrer"
      />`;
    this.#blocked('image', src, verdict.reason);
    return html`<span part="blocked-image"
      ><span>${alt || 'Image'}</span>${
        verdict.reason === 'origin'
          ? html`<button
              type="button"
              @click=${() => (this.loaded = new Set([...this.loaded, src]))}
            >
              ${this.loadImageLabel}
            </button>`
          : nothing
      }</span
    >`;
  }

  #block(b: Block): TemplateResult {
    switch (b.t) {
      case 'heading': {
        const level = Math.min(6, b.level + (this.headingOffset || 0));
        const inner = this.#inline(b.children);
        const tags = [
          html`<h1>${inner}</h1>`,
          html`<h2>${inner}</h2>`,
          html`<h3>${inner}</h3>`,
          html`<h4>${inner}</h4>`,
          html`<h5>${inner}</h5>`,
          html`<h6>${inner}</h6>`,
        ];
        return tags[level - 1] ?? tags[5]!;
      }
      case 'paragraph':
        return html`<p>${this.#inline(b.children)}</p>`;
      case 'hr':
        return html`<hr />`;
      case 'quote':
        return html`<blockquote>
          ${b.children.map((c) => this.#block(c))}
        </blockquote>`;
      case 'list': {
        const items = b.items.map(
          (item) =>
            html`<li>
              ${
                item.task === null
                  ? nothing
                  : html`<input
                      type="checkbox"
                      disabled
                      ?checked=${item.task}
                      aria-label=${item.task ? 'Done' : 'Not done'}
                    />`
              }
              ${item.children.map((c) => this.#block(c))}
            </li>`,
        );
        return b.ordered
          ? html`<ol start=${b.start}>
              ${items}
            </ol>`
          : html`<ul>
              ${items}
            </ul>`;
      }
      case 'table':
        return html`<div part="table-wrap">
          <table>
            <thead>
              <tr>
                ${b.head.map((h, i) => html`<th scope="col" align=${b.align[i] ?? nothing}>${this.#inline(h)}</th>`)}
              </tr>
            </thead>
            <tbody>
              ${b.rows.map(
                (row) =>
                  html`<tr>
                    ${row.map((c, i) => html`<td align=${b.align[i] ?? nothing}>${this.#inline(c)}</td>`)}
                  </tr>`,
              )}
            </tbody>
          </table>
        </div>`;
      case 'code':
        return html`<div part="code-block">
          <div part="code-header">
            <span>${b.lang || 'code'}</span>
            <war-copy-button
              .value=${b.text}
              .language=${b.lang}
              @war-copy-success=${() => this.emit('chat-code-copy', { text: b.text, language: b.lang })}
              >${this.copyLabel}</war-copy-button
            >
          </div>
          <pre><code>${b.text}</code></pre>
        </div>`;
    }
  }

  protected override render() {
    if (this.renderMarkdown) {
      const out = this.renderMarkdown(this.source);
      return html`<div part="content">${out}</div>`;
    }
    const blocks = parseMarkdown(this.source, {
      streaming: this.streaming,
      incompleteLinkMode: this.incompleteLinkMode,
    });
    return html`<div part="content">${blocks.map((b) => this.#block(b))}</div>`;
  }
}

defineWarElement('chat-markdown', WarChatMarkdown);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-markdown': WarChatMarkdown;
  }
}
