import { getWarChatMarkdownInternals, getWarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { getMarkdownStrings } from './markdown-strings.js';
import { renderCitationText, renderCitation } from './markdown-citations.js';
import { resolveUrl, emitBlocked, renderLink, handleLinkClick } from './markdown-link-render.js';
import { copyTable, renderBlock } from './markdown-block-render.js';
import { renderInline } from './markdown-inline-render.js';
import { renderImage } from './markdown-image-render.js';
import { css, html, nothing, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { markdownStyles } from './markdown-styles.js';
import { WarElement } from '../../base/war-element.js';
import '../copy-button/war-copy-button.js';
import {
  runRenderer,
  type WarChatBlockRenderer,
  type WarChatRenderers,
} from './chat-renderers.js';
import {
  chatMessages,
  formatChat,
  type WarChatMessages,
} from './chat-messages.js';
import { tableToText } from './markdown-core.js';
import type { ChatSource, WarChatSourceItem } from './chat-core.js';
import {
  checkImage,
  parseMarkdown,
  safeLink,
  type Block,
  type Inline,
} from './markdown-core.js';

export type WarChatUrlKind = 'link' | 'image';
export type WarChatCitationStyle = 'number' | 'domain';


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
 * @csspart block - Wrapper of a block drawn by `blockRenderers`.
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
    strings: { attribute: false },
    locale: { type: String },
    sources: { attribute: false },
    citationMap: { attribute: false },
    citationStyle: { attribute: 'citation-style' },
    tableTools: { type: Boolean, attribute: 'table-tools' },
    blockRenderers: { attribute: false },
  };
  declare tableTools: boolean;
  /** Render functions for fenced blocks by language (CHAT-A04-F11). */
  declare blockRenderers: WarChatRenderers<WarChatBlockRenderer> | undefined;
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
  declare renderMarkdown: ((source: string) => unknown) | undefined;
  declare strings: Partial<WarChatMessages>;
  declare locale: string;
  declare sources: WarChatSourceItem[];
  /** Maps a marker number of the original source list to the displayed number. */
  declare citationMap: Record<number, number> | undefined;
  declare citationStyle: WarChatCitationStyle;
  protected get loaded(): Set<string> {
    return getWarChatMarkdownInternals(this).state.loaded;
  }
  protected set loaded(value: Set<string>) {
    if (getWarChatMarkdownInternals(this).state.loaded === value) return;
    getWarChatMarkdownInternals(this).state.loaded = value;
    this.requestUpdate();
  }
  protected get openCard(): string {
    return getWarChatMarkdownInternals(this).state.openCard;
  }
  protected set openCard(value: string) {
    if (getWarChatMarkdownInternals(this).state.openCard === value) return;
    getWarChatMarkdownInternals(this).state.openCard = value;
    this.requestUpdate();
  }

  constructor() {
    super();
    this.tableTools = false;
    this.blockRenderers = undefined;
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
    this.strings = {};
    this.locale = '';
    this.sources = [];
    this.citationMap = undefined;
    this.citationStyle = 'number';
  }

  protected override render() {
    getWarChatMarkdownInternals(this).cards = 0;
    if (this.renderMarkdown) {
      const out = this.renderMarkdown(this.source);
      return html`<div part="content">${out}</div>`;
    }
    const blocks = parseMarkdown(this.source, {
      streaming: this.streaming,
      incompleteLinkMode: this.incompleteLinkMode,
    });
    return html`<div part="content">${blocks.map((b) => renderBlock(getWarChatMarkdownHost(this), b))}</div>`;
  }
}

defineWarElement('chat-markdown', WarChatMarkdown);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-markdown': WarChatMarkdown;
  }
}
