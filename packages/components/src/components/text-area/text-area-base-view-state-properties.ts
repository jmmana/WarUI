import type { WarTextAreaHighlightRange } from './text-area-helpers.js';
import type { WarTextAreaDictationState, WarTextAreaSpeakingState } from './text-area-editing-helpers.js';
import type { WarTextAreaSaveState } from './text-area-collaboration-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseFeatureStateProperties } from './text-area-base-feature-state-properties.js';

/** Internal view state properties of the text area. */
export abstract class TextAreaBaseViewStateProperties extends TextAreaBaseFeatureStateProperties {
  static override properties: PropertyDeclarations = {
    isSystemReducedMotion: { state: true },

    manualHeight: { state: true },

    manualWidth: { state: true },

    isValidating: { state: true },

    reported: { state: true },

    transientNotice: { state: true },

    asyncResult: { state: true },

    isMentionOpen: { state: true },

    mentionActiveIndex: { state: true },

    emojiPickerOpen: { state: true },

    emojiSearchQuery: { state: true },

    recentEmojis: { state: true },

    isSnippetsMenuOpen: { state: true },

    findOpen: { state: true },

    findQuery: { state: true },

    findReplaceText: { state: true },

    findCaseSensitive: { state: true },

    findWholeWord: { state: true },

    findCurrentIndex: { state: true },

    isDragActive: { state: true },

    isTabEscaped: { state: true },

    dictationState: { state: true },

    speakingState: { state: true },

    speechStatusMessage: { state: true },

    activePlaceholderIndex: { state: true },

    copyState: { state: true },

    hasPrefixSlot: { state: true },

    hasSuffixSlot: { state: true },

    hasActionsSlot: { state: true },

    hasHeaderSlot: { state: true },

    hasFooterSlot: { state: true },

    internalSaveState: { state: true },
  };

  private declare isSystemReducedMotion: boolean;

  private declare manualHeight: number | undefined;

  private declare manualWidth: number | undefined;

  private declare isValidating: boolean;

  private declare reported: boolean;

  private declare transientNotice: string;

  private declare asyncResult:
    | {
        valid: boolean;
        message?: string;
        suggestion?: string;
        highlights?: readonly WarTextAreaHighlightRange[];
      }
    | undefined;

  private declare isMentionOpen: boolean;

  private declare mentionActiveIndex: number;

  private declare emojiPickerOpen: boolean;

  private declare emojiSearchQuery: string;

  private declare recentEmojis: readonly string[];

  private declare isSnippetsMenuOpen: boolean;

  private declare findOpen: boolean;

  private declare findQuery: string;

  private declare findReplaceText: string;

  private declare findCaseSensitive: boolean;

  private declare findWholeWord: boolean;

  private declare findCurrentIndex: number;

  private declare isDragActive: boolean;

  private declare isTabEscaped: boolean;

  private declare dictationState: WarTextAreaDictationState;

  private declare speakingState: WarTextAreaSpeakingState;

  private declare speechStatusMessage: string;

  private declare activePlaceholderIndex: number;

  private declare copyState: 'idle' | 'copied' | 'error';

  private declare hasPrefixSlot: boolean;

  private declare hasSuffixSlot: boolean;

  private declare hasActionsSlot: boolean;

  private declare hasHeaderSlot: boolean;

  private declare hasFooterSlot: boolean;

  private declare internalSaveState: WarTextAreaSaveState;

  constructor() {
    super();
    this.isSystemReducedMotion = false;
    this.manualHeight = undefined;
    this.manualWidth = undefined;
    this.isValidating = false;
    this.reported = false;
    this.transientNotice = '';
    this.asyncResult = undefined;
    this.isMentionOpen = false;
    this.mentionActiveIndex = 0;
    this.emojiPickerOpen = false;
    this.emojiSearchQuery = '';
    this.recentEmojis = [];
    this.isSnippetsMenuOpen = false;
    this.findOpen = false;
    this.findQuery = '';
    this.findReplaceText = '';
    this.findCaseSensitive = false;
    this.findWholeWord = false;
    this.findCurrentIndex = -1;
    this.isDragActive = false;
    this.isTabEscaped = false;
    this.dictationState = 'idle';
    this.speakingState = 'idle';
    this.speechStatusMessage = '';
    this.activePlaceholderIndex = -1;
    this.copyState = 'idle';
    this.hasPrefixSlot = false;
    this.hasSuffixSlot = false;
    this.hasActionsSlot = false;
    this.hasHeaderSlot = false;
    this.hasFooterSlot = false;
    this.internalSaveState = 'idle';
  }

}
