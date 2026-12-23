import type { PropertyDeclarations } from 'lit';
import type {
  WarChatIndicator,
  WarChatCustomAction,
} from './war-chat-message.js';
import type {
  WarChatStarter,
  WarChatAnnounce,
  WarChatAnnouncementKey,
} from './war-chat.js';
import { WarElement } from '../../base/war-element.js';

/** Welcome, announcement, composer and layout options of the chat element. */
export abstract class WarChatBaseOptions extends WarElement {
  static override properties: PropertyDeclarations = {
    welcomeTitle: { attribute: 'welcome-title' },
    welcomeDescription: { attribute: 'welcome-description' },
    emptyLayout: { attribute: 'empty-layout', reflect: true },
    starters: { attribute: false },
    starterBehavior: { attribute: 'starter-behavior' },
    announce: { reflect: true },
    announceMaxLength: { type: Number, attribute: 'announce-max-length' },
    announcements: { attribute: false },
    stillWorkingMs: { type: Number, attribute: 'still-working-ms' },
    autofocus: { type: Boolean },
    showAvatar: { attribute: 'show-avatar' },
    showName: { type: Boolean, attribute: 'show-name' },
    showTime: { attribute: 'show-time' },
    formatTime: { attribute: false },
    dateSeparators: { type: Boolean, attribute: 'date-separators' },
    caret: { type: Boolean },
    indicator: { reflect: true },
    indicatorDelay: { type: Number, attribute: 'indicator-delay' },
    customActions: { attribute: false },
    readonly: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    hideComposer: { type: Boolean, attribute: 'hide-composer' },
    showFollowUps: { type: Boolean, attribute: 'show-follow-ups' },
    tableTools: { type: Boolean, attribute: 'table-tools' },
    controlled: { type: Boolean },
    suggestions: { attribute: false },
    suggestionBehavior: { attribute: 'suggestion-behavior' },
    disclaimer: { type: String },
    density: { reflect: true },
  };

  declare welcomeTitle: string;

  declare welcomeDescription: string;

  declare emptyLayout: 'center' | 'top';

  declare starters: WarChatStarter[];

  declare starterBehavior: 'send' | 'fill';

  declare announce: WarChatAnnounce;

  declare announceMaxLength: number;

  declare announcements: Partial<Record<WarChatAnnouncementKey, boolean>>;

  declare stillWorkingMs: number;

  declare autofocus: boolean;

  declare showAvatar: 'none' | 'assistant' | 'all';

  declare showName: boolean;

  declare showTime: 'never' | 'hover' | 'always';

  declare formatTime: ((time: number) => string) | undefined;

  declare dateSeparators: boolean;

  declare caret: boolean;

  declare indicator: WarChatIndicator;

  declare indicatorDelay: number;

  declare customActions: WarChatCustomAction[];

  declare readonly: boolean;

  declare disabled: boolean;

  declare hideComposer: boolean;

  declare showFollowUps: boolean;

  declare tableTools: boolean;

  declare controlled: boolean;

  declare suggestions: WarChatStarter[];

  declare suggestionBehavior: 'send' | 'fill';

  declare disclaimer: string;

  declare density: 'compact' | 'comfortable' | 'spacious';

  constructor() {
    super();
    this.welcomeTitle = '';
    this.welcomeDescription = '';
    this.emptyLayout = 'center';
    this.starters = [];
    this.starterBehavior = 'send';
    this.announce = 'complete';
    this.announceMaxLength = 300;
    this.announcements = {};
    this.stillWorkingMs = 15_000;
    this.autofocus = false;
    this.showAvatar = 'none';
    this.showName = false;
    this.showTime = 'never';
    this.formatTime = undefined;
    this.dateSeparators = false;
    this.caret = false;
    this.indicator = 'dots';
    this.indicatorDelay = 0;
    this.customActions = [];
    this.readonly = false;
    this.disabled = false;
    this.hideComposer = false;
    this.showFollowUps = true;
    this.tableTools = false;
    this.controlled = false;
    this.suggestions = [];
    this.suggestionBehavior = 'fill';
    this.disclaimer = '';
    this.density = 'comfortable';
  }
}
