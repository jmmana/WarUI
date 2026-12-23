import type {
  WarChatRenderers,
  WarChatPartRenderer,
  WarChatBlockRenderer,
  WarChatToolRenderer,
} from './chat-renderers.js';
import type { WarChatItem } from './chat-core.js';
import type { WarChatMotion } from './war-chat-typing-indicator.js';
import type { WarChatMessages } from './chat-messages.js';
import type {
  WarChatLayout,
  WarChatEnter,
  WarChatReveal,
  WarChatWaiting,
  WarChatAction,
  WarChatIndicator,
  WarChatCustomAction,
  WarChatCopyFormat,
  WarChatReasoningDefault,
  WarChatSourcesLayout,
  WarChatToolLabel,
  WarChatCopyOptions,
  WarChatMarkdownMode,
  WarChatMarkdownOptions,
} from './war-chat-message.js';
import { WarElement } from '../../base/war-element.js';

/** Properties, defaults and attribute table of the chat message element. */
export abstract class WarChatMessageBaseProperties extends WarElement {
  static override properties = {
    message: { attribute: false },
    layout: { reflect: true },
    motion: { reflect: true },
    reveal: { reflect: true },
    enter: { reflect: true },
    waiting: { reflect: true },
    markdown: { reflect: true },
    markdownOptions: { attribute: false },
    entering: { type: Boolean, reflect: true },
    strings: { attribute: false },
    locale: { type: String },
    actions: { attribute: false },
    actionsVisibility: { attribute: 'actions-visibility', reflect: true },
    copyFormat: { attribute: 'copy-format' },
    copyOptions: { attribute: false },
    canRegenerate: { type: Boolean, attribute: 'can-regenerate' },
    previousUserId: { attribute: false },
    reasoningDefault: { attribute: 'reasoning-default' },
    toolLabels: { attribute: false },
    sourcesLayout: { attribute: 'sources-layout' },
    sourceFavicon: { attribute: false },
    citationStyle: { attribute: 'citation-style' },
    messageLabel: { attribute: false },
    messageDir: { attribute: 'message-dir' },
    showAvatar: { attribute: 'show-avatar', reflect: true },
    showName: { type: Boolean, attribute: 'show-name' },
    showTime: { attribute: 'show-time', reflect: true },
    formatTime: { attribute: false },
    caret: { type: Boolean },
    indicator: { reflect: true },
    indicatorDelay: { type: Number, attribute: 'indicator-delay' },
    customActions: { attribute: false },
    readonly: { type: Boolean, reflect: true },
    showFollowUps: { type: Boolean, attribute: 'show-follow-ups' },
    tableTools: { attribute: 'table-tools' },
    roleKind: { attribute: 'role-kind', reflect: true },
    partRenderers: { attribute: false },
    blockRenderers: { attribute: false },
    toolRenderers: { attribute: false },
  };

  /** Render functions for `custom` parts by `kind` (CHAT-A01-F08). */
  declare partRenderers: WarChatRenderers<WarChatPartRenderer> | undefined;

  /** Render functions for fenced blocks by language (CHAT-A04-F11). */
  declare blockRenderers: WarChatRenderers<WarChatBlockRenderer> | undefined;

  /** Render functions for tool result cards by tool name (CHAT-A07-F07). */
  declare toolRenderers: WarChatRenderers<WarChatToolRenderer> | undefined;

  declare message: WarChatItem | undefined;

  declare layout: WarChatLayout;

  declare motion: WarChatMotion;

  declare reveal: WarChatReveal;

  declare enter: WarChatEnter;

  declare waiting: WarChatWaiting;

  declare markdown: WarChatMarkdownMode;

  declare markdownOptions: WarChatMarkdownOptions;

  declare entering: boolean;

  declare strings: Partial<WarChatMessages>;

  /** Built-in actions per role; `undefined` uses copy and regenerate (assistant) or copy (user). */
  declare actions: WarChatAction[] | undefined;

  declare actionsVisibility: 'hover' | 'always';

  declare copyFormat: WarChatCopyFormat;

  declare copyOptions: WarChatCopyOptions;

  declare canRegenerate: boolean;

  declare previousUserId: string | undefined;

  declare reasoningDefault: WarChatReasoningDefault;

  declare toolLabels: Record<string, WarChatToolLabel>;

  declare sourcesLayout: WarChatSourcesLayout;

  declare sourceFavicon: ((url: string) => string | undefined) | undefined;

  declare citationStyle: 'number' | 'domain';

  declare messageLabel:
    ((m: WarChatItem, t: WarChatMessages) => string) | undefined;

  declare messageDir: 'auto' | 'inherit';

  declare showAvatar: 'none' | 'assistant' | 'all';

  declare showName: boolean;

  declare showTime: 'never' | 'hover' | 'always';

  declare formatTime: ((time: number) => string) | undefined;

  declare caret: boolean;

  declare indicator: WarChatIndicator;

  declare indicatorDelay: number;

  declare customActions: WarChatCustomAction[];

  declare readonly: boolean;

  declare showFollowUps: boolean;

  declare tableTools: 'none' | 'copy';

  declare locale: string;

  declare roleKind: string;

  constructor() {
    super();
    this.layout = 'mixed';
    this.motion = 'auto';
    this.reveal = 'fade';
    this.enter = 'fade';
    this.waiting = 'dots';
    this.markdown = 'assistant';
    this.markdownOptions = {};
    this.entering = false;
    this.strings = {};
    this.actions = undefined;
    this.actionsVisibility = 'hover';
    this.copyFormat = 'markdown';
    this.copyOptions = {};
    this.canRegenerate = false;
    this.previousUserId = undefined;
    this.reasoningDefault = 'auto';
    this.toolLabels = {};
    this.sourcesLayout = 'collapsed';
    this.sourceFavicon = undefined;
    this.citationStyle = 'number';
    this.messageLabel = undefined;
    this.messageDir = 'auto';
    this.showAvatar = 'none';
    this.showName = false;
    this.showTime = 'never';
    this.formatTime = undefined;
    this.caret = true;
    this.indicator = 'dots';
    this.indicatorDelay = 0;
    this.customActions = [];
    this.readonly = false;
    this.showFollowUps = false;
    this.tableTools = 'none';
    this.locale = '';
    this.roleKind = '';
    this.partRenderers = undefined;
    this.blockRenderers = undefined;
    this.toolRenderers = undefined;
  }
}
