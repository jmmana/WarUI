import { html, nothing } from 'lit';
import type { WarChatMarkdown } from './war-chat-markdown.js';
import { WarElement } from '../../base/war-element.js';
import { messageStyles } from './chat-styles.js';
import { defineFeatures, loadClassFeature } from '../../base/features.js';
import { getWarChatMessageInternals, getWarChatMessageHost } from './war-chat-message-internals.js';
import { stopTimer } from './message-typewriter.js';
import { resolveChatMotion } from './chat-motion.js';
import { getMessageStrings, renderDelayed, canUseMarkdown } from './message-text-render.js';
import { renderError } from './message-error-render.js';
import { getMessageIdentity } from './message-identity.js';
import { buildSources, detectDirection, messageText } from './chat-core.js';
import { renderCaret } from './message-caret-render.js';
import { handleTap } from './message-gestures.js';
import { renderMessagePart } from './message-part-loading.js';
import { renderHeader } from './message-header-render.js';
import { renderParts } from './message-parts-render.js';
import { hasVisibleActions } from './message-visible-actions.js';
import { defineWarElement } from '../../base/registration.js';
import { WarChatMessageBaseProperties } from './war-chat-message-base-properties.js';

export type WarChatLayout = 'bubble' | 'flat' | 'mixed';

export type WarChatEnter = 'fade' | 'slide' | 'scale' | 'none';

export type WarChatReveal = 'none' | 'fade' | 'blur' | 'typewriter';

export type WarChatWaiting = 'dots' | 'thinking' | 'skeleton';

export type WarChatAction = 'copy' | 'regenerate';

export type WarChatIndicator = 'dots' | 'pulse' | 'wave' | 'bars' | 'ring';

export interface WarChatCustomAction {
  id: string;
  label: string;
  /** SVG markup or an icon name accepted by war-icon-button. */
  icon?: string;
  roles?: ('user' | 'assistant' | 'system')[];
  placement?: 'bar' | 'menu';
}

export type WarChatCopyFormat = 'markdown' | 'text' | 'both';

export type WarChatReasoningDefault = 'auto' | 'open' | 'closed';

export type WarChatSourcesLayout = 'collapsed' | 'list' | 'cards';

export interface WarChatToolLabel {
  label: string;
  icon?: string;
}

export interface WarChatCopyDetail {
  id: string;
  format: WarChatCopyFormat;
  /** Hosts may replace `text` (and `html`) before the clipboard is written. */
  text: string;
  html?: string;
}

export interface WarChatCopyOptions {
  reasoning?: boolean;
  tools?: boolean;
  sources?: boolean;
}

export type WarChatMarkdownMode = 'assistant' | 'all' | 'none';

export type WarChatMarkdownOptions = Partial<
  Pick<
    WarChatMarkdown,
    | 'linkBase'
    | 'linkTarget'
    | 'allowedProtocols'
    | 'allowedImageOrigins'
    | 'allowDataImages'
    | 'urlTransform'
    | 'renderMarkdown'
    | 'incompleteLinkMode'
    | 'headingOffset'
  >
>;

/**
 * One message of a conversation (CHAT-A01-F02/F03/F04, CHAT-A02-F01/F03/F05/F06, CHAT-A03-F06).
 * @tag war-chat-message
 * @attr layout - `bubble | flat | mixed` (mixed: user bubble, flat answer).
 * @attr motion - `auto | full | reduced | none`.
 * @attr reveal - Token reveal for streamed text: `none | fade | blur | typewriter`.
 * @attr enter - Arrival preset: `fade | slide | scale | none`.
 * @attr waiting - Indicator while pending: `dots | thinking`.
 * @attr entering - Set by the list for messages added after the first render.
 * @fires war-chat-retry - The retry button of an error message was activated, detail `{ id }`.
 * @csspart message
 * @csspart content
 * @csspart reasoning
 * @csspart error
 * @csspart retry - Only shown when the error is `recoverable` (or the flag is unset).
 * @csspart custom - Wrapper of a part drawn by `partRenderers`.
 * @csspart steps
 * @fires war-chat-render-error - A renderer threw; detail `{ key, error }`. The default rendering is used.
 */
export class WarChatMessage extends WarChatMessageBaseProperties {
  static override styles = [WarElement.styles, messageStyles];


  /** `avatar` loads with its property, the rest when a message first needs them; `chat/full` loads all. */
  static override features = defineFeatures({
    avatar: {
      props: { showAvatar: 'none' },
      load: () => import('./features/avatar.js'),
    },
    actions: { props: [], load: () => import('./features/actions.js') },
    markdown: { props: [], load: () => import('./features/markdown.js') },
    replies: { props: [], load: () => import('./features/replies.js') },
    sources: { props: [], load: () => import('./features/sources.js') },
    steps: { props: [], load: () => import('./features/steps.js') },
    'tool-call': { props: [], load: () => import('./features/tool-call.js') },
    waiting: { props: [], load: () => import('./features/waiting.js') },
  });

  protected get elapsed(): number {
    return getWarChatMessageInternals(this).state.elapsed;
  }

  protected set elapsed(value: number) {
    if (getWarChatMessageInternals(this).state.elapsed === value) return;
    getWarChatMessageInternals(this).state.elapsed = value;
    this.requestUpdate();
  }

  protected get copied(): boolean {
    return getWarChatMessageInternals(this).state.copied;
  }

  protected set copied(value: boolean) {
    if (getWarChatMessageInternals(this).state.copied === value) return;
    getWarChatMessageInternals(this).state.copied = value;
    this.requestUpdate();
  }

  protected get manual(): Record<number, boolean> {
    return getWarChatMessageInternals(this).state.manual;
  }

  protected set manual(value: Record<number, boolean>) {
    if (getWarChatMessageInternals(this).state.manual === value) return;
    getWarChatMessageInternals(this).state.manual = value;
    this.requestUpdate();
  }

  protected get expanded(): Set<string> {
    return getWarChatMessageInternals(this).state.expanded;
  }

  protected set expanded(value: Set<string>) {
    if (getWarChatMessageInternals(this).state.expanded === value) return;
    getWarChatMessageInternals(this).state.expanded = value;
    this.requestUpdate();
  }


  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(getWarChatMessageInternals(this).copyTimer);
    stopTimer(getWarChatMessageHost(this));
    if (getWarChatMessageInternals(this).frame) cancelAnimationFrame(getWarChatMessageInternals(this).frame);
    getWarChatMessageInternals(this).frame = 0;
  }


  /** Parts of a message load while it updates: wait for them too. */
  protected override getUpdateComplete(): Promise<boolean> {
    return this.getFeaturesSettled(super.getUpdateComplete());
  }

  protected override willUpdate(): void {
    const m = this.message;
    this.roleKind = m?.role ?? '';
    this.setAttribute('data-motion', resolveChatMotion(this.motion));
    // An answer is coming or here: fetch its view early, so that the plain text stand-in is rarely seen.
    if (m && canUseMarkdown(getWarChatMessageHost(this), m))
      void loadClassFeature(this.constructor as typeof WarChatMessage, 'markdown');
    const thinking = m?.status === 'pending' && this.waiting === 'thinking';
    if (thinking && !getWarChatMessageInternals(this).timer) {
      const tick = () => {
        const started = this.message?.createdAt ?? getWarChatMessageInternals(this).mountedAt;
        this.elapsed = Math.max(0, Math.floor((Date.now() - started) / 1000));
      };
      tick();
      getWarChatMessageInternals(this).timer = setInterval(tick, 1000);
    } else if (!thinking) stopTimer(getWarChatMessageHost(this));
  }


  /** Moves keyboard focus to this message (CHAT-A11-F04). */
  focusArticle(): void {
    const article = this.shadowRoot?.querySelector<HTMLElement>('article');
    article?.focus();
    article?.scrollIntoView?.({ block: 'nearest' });
  }


  protected override render() {
    const m = this.message;
    if (!m) return nothing;
    const t = getMessageStrings(getWarChatMessageHost(this));
    const { who, when, name } = getMessageIdentity(getWarChatMessageHost(this), m, t);
    getWarChatMessageInternals(this).sources = buildSources(m);
    if (this.messageDir === 'auto' && !getWarChatMessageInternals(this).dir)
      getWarChatMessageInternals(this).dir = detectDirection(messageText(m));
    const dir = this.messageDir === 'auto' ? getWarChatMessageInternals(this).dir : null;
    const delayed = renderDelayed(getWarChatMessageHost(this), m);
    const element = getWarChatMessageHost(this);
    const waiting =
      m.status === 'pending' && m.parts.length === 0 && !delayed
        ? renderMessagePart(element, 'waiting', m, t, delayed)
        : nothing;
    const header = renderHeader(element, m, who, when);
    const isFinished = m.status !== 'streaming' && m.status !== 'pending';
    const note =
      isFinished && (m.status === 'stopped' || m.finishReason === 'length')
        ? renderMessagePart(element, 'replies', 'cut-off', m, t)
        : nothing;
    const followUps =
      element.showFollowUps && m.followUps?.length && m.status === 'complete'
        ? renderMessagePart(element, 'replies', 'follow-ups', m, t)
        : nothing;
    const sources = getWarChatMessageInternals(this).sources.sources.length
      ? renderMessagePart(element, 'sources')
      : nothing;
    const actions =
      isFinished && hasVisibleActions(element, m)
        ? renderMessagePart(element, 'actions', m)
        : nothing;
    const caret = renderCaret(element, m);
    return html`<article
      part="message"
      tabindex="-1"
      aria-label=${name}
      dir=${dir ?? nothing}
      @pointerup=${(event: PointerEvent) => handleTap(getWarChatMessageHost(this), event)}
      aria-live=${m.status === 'streaming' ? 'off' : nothing}
      aria-busy=${m.status === 'pending' || m.status === 'streaming' ? 'true' : 'false'}
    >
      ${header} ${renderParts(getWarChatMessageHost(this), m)} ${caret} ${waiting}
      ${m.status === 'error' ? renderError(element, m, t) : nothing}
      ${note} ${sources} ${followUps} ${actions}
    </article>`;
  }
}


defineWarElement('chat-message', WarChatMessage);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-message': WarChatMessage;
  }
}
