import type { PropertyDeclarations } from 'lit';
import type { WarChatItem } from './chat-core.js';
import type {
  WarChatLayout,
  WarChatEnter,
  WarChatReveal,
  WarChatWaiting,
  WarChatMarkdownMode,
  WarChatMarkdownOptions,
  WarChatAction,
  WarChatCopyFormat,
  WarChatCopyOptions,
  WarChatReasoningDefault,
  WarChatToolLabel,
  WarChatSourcesLayout,
} from './war-chat-message.js';
import type { WarChatMotion } from './war-chat-typing-indicator.js';
import type { WarChatMessages } from './chat-messages.js';
import type {
  WarChatRenderers,
  WarChatPartRenderer,
  WarChatBlockRenderer,
  WarChatToolRenderer,
} from './chat-renderers.js';
import type { WarChatTheme } from './war-chat.js';
import { WarChatBaseOptions } from './war-chat-base-options.js';

/** Message list and message rendering options of the chat element. */
export abstract class WarChatBaseMessageOptions extends WarChatBaseOptions {
  static override properties: PropertyDeclarations = {
    messages: { attribute: false },
    layout: { reflect: true },
    motion: { reflect: true },
    enter: { reflect: true },
    reveal: { reflect: true },
    waiting: { reflect: true },
    markdown: { reflect: true },
    markdownOptions: { attribute: false },
    strings: { attribute: false },
    locale: { type: String },
    label: { type: String },
    heading: { type: String },
    theme: { reflect: true },
    fullscreen: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    bottomThreshold: { type: Number, attribute: 'bottom-threshold' },
    scrollButton: { type: Boolean, attribute: 'scroll-button' },
    actions: { attribute: false },
    actionsVisibility: { attribute: 'actions-visibility' },
    copyFormat: { attribute: 'copy-format' },
    copyOptions: { attribute: false },
    regenerateMode: { attribute: 'regenerate-mode' },
    allowMidThreadRegenerate: {
      type: Boolean,
      attribute: 'allow-mid-thread-regenerate',
    },
    reasoningDefault: { attribute: 'reasoning-default' },
    toolLabels: { attribute: false },
    partRenderers: { attribute: false },
    blockRenderers: { attribute: false },
    toolRenderers: { attribute: false },
    sourcesLayout: { attribute: 'sources-layout' },
    sourceFavicon: { attribute: false },
    citationStyle: { attribute: 'citation-style' },
    messageLabel: { attribute: false },
    messageDir: { attribute: 'message-dir' },
  };

  declare messages: WarChatItem[];

  declare layout: WarChatLayout;

  declare motion: WarChatMotion;

  declare enter: WarChatEnter;

  declare reveal: WarChatReveal;

  declare waiting: WarChatWaiting;

  declare markdown: WarChatMarkdownMode;

  declare markdownOptions: WarChatMarkdownOptions;

  declare strings: Partial<WarChatMessages>;

  declare locale: string;

  declare label: string;

  /** @deprecated Use `label`. */
  declare heading: string;

  declare theme: WarChatTheme;

  declare fullscreen: boolean;

  declare loading: boolean;

  declare autoScroll: boolean;

  declare bottomThreshold: number;

  declare scrollButton: boolean;

  declare actions: WarChatAction[] | undefined;

  declare actionsVisibility: 'hover' | 'always';

  declare copyFormat: WarChatCopyFormat;

  declare copyOptions: WarChatCopyOptions;

  declare regenerateMode: 'branch' | 'replace';

  declare allowMidThreadRegenerate: boolean;

  declare reasoningDefault: WarChatReasoningDefault;

  declare toolLabels: Record<string, WarChatToolLabel>;

  declare partRenderers: WarChatRenderers<WarChatPartRenderer> | undefined;

  declare blockRenderers: WarChatRenderers<WarChatBlockRenderer> | undefined;

  declare toolRenderers: WarChatRenderers<WarChatToolRenderer> | undefined;

  declare sourcesLayout: WarChatSourcesLayout;

  declare sourceFavicon: ((url: string) => string | undefined) | undefined;

  declare citationStyle: 'number' | 'domain';

  declare messageLabel:
    ((m: WarChatItem, t: WarChatMessages) => string) | undefined;

  declare messageDir: 'auto' | 'inherit';

  constructor() {
    super();
    this.messages = [];
    this.layout = 'mixed';
    this.motion = 'auto';
    this.enter = 'fade';
    this.reveal = 'fade';
    this.waiting = 'dots';
    this.markdown = 'assistant';
    this.markdownOptions = {};
    this.strings = {};
    this.locale = '';
    this.label = '';
    this.heading = '';
    this.theme = 'auto';
    this.fullscreen = false;
    this.loading = false;
    this.autoScroll = true;
    this.bottomThreshold = 48;
    this.scrollButton = true;
    this.actions = undefined;
    this.actionsVisibility = 'hover';
    this.copyFormat = 'markdown';
    this.copyOptions = {};
    this.regenerateMode = 'branch';
    this.allowMidThreadRegenerate = false;
    this.reasoningDefault = 'auto';
    this.toolLabels = {};
    this.partRenderers = undefined;
    this.blockRenderers = undefined;
    this.toolRenderers = undefined;
    this.sourcesLayout = 'collapsed';
    this.sourceFavicon = undefined;
    this.citationStyle = 'number';
    this.messageLabel = undefined;
    this.messageDir = 'auto';
  }
}
