import { type PropertyValues } from 'lit';
import { palettes } from '@warlockcode/warui-themes';
import type { Message } from '@warlockcode/warui-core';

import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { defineFeatures } from '../../base/features.js';
import { textAreaPatternChromeStyles } from './text-area-styles-pattern-chrome.js';

import { createTextAreaTheme, createTextAreaThemeProvider, getExportedTextAreaTokens, textAreaParts, textAreaStates, textAreaTokens, type WarTextAreaBrandInput, type WarTextAreaBrandTheme, type WarTextAreaExportTokensOptions } from './text-area-theming-helpers.js';
import { type WarTextAreaLocaleChangeDetail } from './text-area-i18n-helpers.js';
import { WAR_TEXT_AREA_ENGINE_NOTES, WAR_TEXT_AREA_REFERENCE_STATES, type WarTextAreaReferenceStateSpec } from './text-area-reliability-helpers.js';
import { en as textAreaEnglish } from '@warlockcode/warui-core/i18n/messages/text-area';
import { registerMessages } from '../../base/messages.js';


import { catalog } from './text-area-catalog.js';

import { TEXT_AREA_STYLES } from './text-area-styles.js';
import { getTextAreaHost } from './text-area-host.js';
import { textAreaInstances } from './text-area-instances.js';
import type { TemplateResult } from 'lit';

import { handleExportTokens } from './text-area-theming.js';

import { willUpdate } from './text-area-lifecycle-will-update.js';
import { updated } from './text-area-lifecycle-updated.js';

import { render } from './text-area-render.js';
import { restorePreUpgradeProperties } from './text-area-pre-upgrade.js';
import { syncExplicitAttributeFlag, syncConnectedAttributeEffects } from './text-area-lifecycle-attributes.js';
import { prepareConnect, handleConnected, prepareDisconnect, restoreFocusAfterDisconnect, handleFirstUpdated } from './text-area-lifecycle-connect.js';
import { registerScopedTextArea } from './text-area-register-scoped.js';
import { TextAreaBaseContentProperties } from './text-area-base-content-properties.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';
registerMessages('text-area', 'en', textAreaEnglish);

export type { WarTextAreaInputDetail, WarTextAreaChangeDetail, WarTextAreaFocusDetail, WarTextAreaSelectDetail, WarTextAreaResetDetail, WarTextAreaResizeDetail, WarTextAreaValidateDetail, WarTextAreaHistoryDetail, WarTextAreaMentionQueryDetail, WarTextAreaMentionSelectDetail, WarTextAreaEmojiSelectDetail, WarTextAreaSnippetInsertDetail, WarTextAreaFindDetail, WarTextAreaReplaceDetail, WarTextAreaPasteDetail, WarTextAreaDropDetail, WarTextAreaDictationDetail, WarTextAreaSpeakDetail, WarTextAreaClearDetail, WarTextAreaCopyDetail, WarTextAreaFullscreenDetail, WarTextAreaToolbarActionDetail, WarTextAreaSendDetail, WarTextAreaAttachmentsChangeDetail, WarTextAreaDraftSaveDetail, WarTextAreaDraftRestoreDetail, WarTextAreaDraftClearDetail, WarTextAreaSaveRetryDetail, WarTextAreaAttachmentErrorDetail, WarTextAreaImagePasteDetail } from './text-area-event-types.js';
export type { WarTextAreaAnnotationsChangeDetail, WarTextAreaAnnotationSelectDetail, WarTextAreaAnnotationReplyDetail, WarTextAreaVersionSaveDetail, WarTextAreaVersionRestoreDetail, WarTextAreaRemoteChangeDetail, WarTextAreaMentionsChangeDetail, WarTextAreaTransformDetail, WarTextAreaImportDetail, WarTextAreaExportDetail, WarTextAreaRecentSelectDetail, WarTextAreaRecentClearDetail, WarTextAreaPreviewChangeDetail, WarTextAreaSmsChangeDetail, WarTextAreaSendBlockedDetail, WarTextAreaReviewChangeDetail, WarTextAreaNoteChangeDetail, WarTextAreaLanguageChangeDetail, WarTextAreaTranslationsChangeDetail, WarTextAreaInlineSaveDetail, WarTextAreaInlineCancelDetail, WarTextAreaKeydownDetail, WarTextAreaAnnounceDetail, WarTextAreaChangeSummaryDetail, WarTextAreaPerfDetail, WarTextAreaIncrementalUpdateDetail, WarTextAreaFeatureLoadDetail, WarTextAreaErrorDetail, WarTextAreaRetryDetail, WarTextAreaContainerResizeDetail, WarTextAreaInvalidDetail } from './text-area-feature-event-types.js';
export type { WarTextAreaStrings } from './text-area-strings-type.js';

export type { WarTextAreaLocaleChangeDetail };

/**
 * Multi-line text input with configurable rows, auto-grow, resize handle,
 * controlled mode, programmatic control, floating label, limits, counters,
 * validation, async checks, warnings, and accessibility.
 * @tag war-text-area
 * @prop {() => number} clock - Optional deterministic clock callback returning epoch milliseconds.
 * @prop {(feature: string) => Promise<unknown>} featureLoader - Optional custom dynamic loader hook for lazy features.
 * @prop {Intl.NumberFormatOptions} numberFormat - Options passed to `Intl.NumberFormat` for localized counts.
 * @prop {Intl.DateTimeFormatOptions} dateFormat - Options passed to `Intl.DateTimeFormat` for dates and timestamps.
 * @prop {Record<string, unknown>} messages - Per-instance message catalog overrides (plain, plural, or select templates).
 * @prop {unknown} messageFormat - Plural or select message template formatting the primary count readout.
 * @prop {Intl.PluralRulesOptions} pluralRules - Options passed to `Intl.PluralRules` for plural category selection.
 * @prop {Intl.CollatorOptions} collator - Options passed to `Intl.Collator` for `sortLabels()`.
 * @slot label - Optional custom label markup replacing the `label` string.
 * @slot tooltip - Optional custom tooltip markup replacing the `tooltip` string.
 * @slot empty - Optional custom empty-state markup displayed when the field is empty.
 * @slot prefix - Leading icon, text, or control placed before the textarea.
 * @slot suffix - Trailing icon, text, or action button placed after the textarea.
 * @slot header - Optional custom content rendered in the header toolbar area.
 * @slot footer - Optional custom content rendered in the footer toolbar area.
 * @slot actions - Optional corner action buttons (e.g., send or attach).
 */
export class WarTextArea extends TextAreaBaseContentProperties {

  /** Loaded when one of their properties is set; `text-area/full` loads all. */
  static override features = defineFeatures({
    emoji: {
      props: { emojiPicker: false, emojiSkinTone: 0 },
      load: () => import('./features/emoji.js'),
    },
    diagnostics: {
      props: { diagnosticsPanel: false, testing: false },
      load: () => import('./features/diagnostics.js'),
    },
    find: {
      props: { findOpen: false },
      load: () => import('./features/find.js'),
    },
    versions: {
      props: { versionsOpen: false },
      load: () => import('./features/versions.js'),
    },
    annotations: {
      props: { annotationComposerOpen: false, annotations: [] },
      load: () => import('./features/annotations.js'),
    },
    'recent-values': {
      props: { recentValuesOpen: false },
      load: () => import('./features/recent-values.js'),
    },
    toolbar: {
      props: {
        toolbar: undefined, historyControls: false, emojiPicker: false, snippets: [], findEnabled: false,
        acceptFiles: '', dictation: false, readAloud: false, annotatable: false, versionHistory: false,
        transform: undefined, importExport: false, recentValues: false, hasHeaderSlot: false, hasFooterSlot: false,
      },
      load: () => import('./features/toolbar.js'),
    },
    transform: {
      props: { transform: undefined },
      load: () => import('./features/transform.js'),
    },
    mentions: {
      props: { mentions: [], triggers: [] },
      load: () => import('./features/mentions.js'),
    },
    attachments: {
      props: { pasteImages: false, acceptFiles: '', uploadHandler: undefined },
      load: () => import('./features/attachments.js'),
    },
    importFile: {
      props: { importExport: false },
      load: () => import('./features/import-file.js'),
    },
    /** Optional public methods; loaded by the first call to one of them. */
    api: {
      props: {},
      load: () => import('./features/api.js'),
    },
  });

  static formAssociated = true;

  static development = false;

  static override styles = [
    WarElement.styles,
    ...TEXT_AREA_STYLES,
    textAreaPatternChromeStyles,
    requiredLabelStyles,
  ];

  private static readonly instances = textAreaInstances;

  /** @ignore Same name as the `tokens` property; the manifest would merge both. */
  static readonly tokens = textAreaTokens;

  static readonly parts = textAreaParts;

  static readonly states = textAreaStates;

  static readonly palettes = palettes;

  static readonly ThemeProvider = createTextAreaThemeProvider;

  /** Registers an isolated custom-element tag name for micro-frontends without global clashes. */
  static registerAs(
    tagName: string,
    registry: CustomElementRegistry = customElements,
  ): typeof WarTextArea {
    return registerScopedTextArea(WarTextArea, tagName, registry);
  }

  /**
   * Registers or overrides built-in message templates for a locale across all
   * `war-text-area` instances. Invalid templates are skipped and reported by key.
   */
  static setMessages(
    locale: string,
    entries: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = catalog.register(locale, entries);
    for (const instance of WarTextArea.instances) {
      instance.requestUpdate();
    }
    return rejected;
  }

  /** Merges message overrides onto this `war-text-area` instance only. */
  setMessages(entries: Readonly<Record<string, Message>>): void {
    this.messages = { ...this.messages, ...entries };
  }

  /** Canonical reference states for visual regression and accessibility checks. */
  static readonly referenceStates: readonly WarTextAreaReferenceStateSpec[] =
    WAR_TEXT_AREA_REFERENCE_STATES;

  /** Canonical reference states for visual regression and accessibility checks. */
  get referenceStates(): readonly WarTextAreaReferenceStateSpec[] {
    return WAR_TEXT_AREA_REFERENCE_STATES;
  }

  /** Documented engine differences for deterministic testing. */
  static readonly engineNotes = WAR_TEXT_AREA_ENGINE_NOTES;

  /** Generates a complete brand theme with contrast verification for `war-text-area`. */
  static createTheme(
    input: string | WarTextAreaBrandInput,
  ): WarTextAreaBrandTheme {
    return createTextAreaTheme(input);
  }

  /** Exports all `--war-text-area-*` and theme tokens as plain CSS custom properties. */
  static exportTokens(
    options: WarTextAreaExportTokensOptions = {},
  ): string {
    return getExportedTextAreaTokens(options);
  }

  /** Exports all tokens including this instance's resolved theme, brand, palette, and overrides. */
  exportTokens(options: WarTextAreaExportTokensOptions = {}): string {
    return handleExportTokens(getTextAreaHost(this), options);
  }

  /** The host `role` is also an input; ignore the writes this element makes itself. */
  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    syncExplicitAttributeFlag(getTextAreaHost(this), name, newValue);
    syncConnectedAttributeEffects(getTextAreaHost(this), name);
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    prepareConnect(getTextAreaHost(this));
    super.connectedCallback();
    WarTextArea.instances.add(this);
    handleConnected(getTextAreaHost(this));
  }

  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    const restoreTarget = prepareDisconnect(getTextAreaHost(this));
    super.disconnectedCallback();
    restoreFocusAfterDisconnect(getTextAreaHost(this), restoreTarget);
  }

  /** Copies value and selection into the textarea and finishes the first render. */
  override firstUpdated(): void {
    handleFirstUpdated(getTextAreaHost(this));
  }

  /** Sanitises the value and derives the state for the next render. */
  override willUpdate(changed: PropertyValues<this>): void {
    return willUpdate(getTextAreaHost(this), changed);
  }

  /** Syncs the textarea, form value and observers after a render. */
  override updated(changed: PropertyValues<this>): void {
    return updated(getTextAreaHost(this), changed);
  }

  override render(): TemplateResult<1> {
    return render(getTextAreaHost(this));
  }

  /** Restores the properties that were set before the element upgraded. */
  constructor() {
    super();

    restorePreUpgradeProperties(this);
  }
}

export type WarTextAreaElement = WarTextArea;

/** Registers `<war-text-area>` (or `<prefix>-text-area`). */
export function registerWarTextArea(options?: {
  prefix?: string;
  tagName?: string;
  registry?: CustomElementRegistry;
}): string {
  const tagName =
    options?.tagName ?? `${options?.prefix ?? 'war'}-text-area`;
  if (tagName === 'war-text-area') {
    const registry = options?.registry ?? globalThis.customElements;
    if (registry?.get('war-text-area')) return 'war-text-area';
    return defineWarElement('text-area', WarTextArea, options);
  }
  WarTextArea.registerAs(tagName, options?.registry);
  return tagName;
}

registerWarTextArea();

declare global {
  interface HTMLElementTagNameMap {
    'war-text-area': WarTextArea;
  }
}
