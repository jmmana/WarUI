import type {
  WarTextArea,
  WarTextAreaAnnounceDetail,
  WarTextAreaAnnotationReplyDetail,
  WarTextAreaAnnotationsChangeDetail,
  WarTextAreaAnnotationSelectDetail,
  WarTextAreaAttachmentErrorDetail,
  WarTextAreaAttachmentsChangeDetail,
  WarTextAreaChangeDetail,
  WarTextAreaChangeSummaryDetail,
  WarTextAreaClearDetail,
  WarTextAreaContainerResizeDetail,
  WarTextAreaCopyDetail,
  WarTextAreaDictationDetail,
  WarTextAreaDraftClearDetail,
  WarTextAreaDraftRestoreDetail,
  WarTextAreaDraftSaveDetail,
  WarTextAreaDropDetail,
  WarTextAreaEmojiSelectDetail,
  WarTextAreaErrorDetail,
  WarTextAreaExportDetail,
  WarTextAreaFeatureLoadDetail,
  WarTextAreaFindDetail,
  WarTextAreaFocusDetail,
  WarTextAreaFullscreenDetail,
  WarTextAreaHistoryDetail,
  WarTextAreaImagePasteDetail,
  WarTextAreaImportDetail,
  WarTextAreaIncrementalUpdateDetail,
  WarTextAreaInlineCancelDetail,
  WarTextAreaInlineSaveDetail,
  WarTextAreaInputDetail,
  WarTextAreaInvalidDetail,
  WarTextAreaKeydownDetail,
  WarTextAreaLanguageChangeDetail,
  WarTextAreaLocaleChangeDetail,
  WarTextAreaMentionQueryDetail,
  WarTextAreaMentionsChangeDetail,
  WarTextAreaMentionSelectDetail,
  WarTextAreaNoteChangeDetail,
  WarTextAreaPasteDetail,
  WarTextAreaPerfDetail,
  WarTextAreaPreviewChangeDetail,
  WarTextAreaRecentClearDetail,
  WarTextAreaRecentSelectDetail,
  WarTextAreaRemoteChangeDetail,
  WarTextAreaReplaceDetail,
  WarTextAreaResetDetail,
  WarTextAreaResizeDetail,
  WarTextAreaRetryDetail,
  WarTextAreaReviewChangeDetail,
  WarTextAreaSaveRetryDetail,
  WarTextAreaSelectDetail,
  WarTextAreaSendBlockedDetail,
  WarTextAreaSendDetail,
  WarTextAreaSmsChangeDetail,
  WarTextAreaSnippetInsertDetail,
  WarTextAreaSpeakDetail,
  WarTextAreaToolbarActionDetail,
  WarTextAreaTransformDetail,
  WarTextAreaTranslationsChangeDetail,
  WarTextAreaValidateDetail,
  WarTextAreaVersionRestoreDetail,
  WarTextAreaVersionSaveDetail,
} from './war-text-area.js';
import type { WarTextAreaLabelPlacement, WarTextAreaResize, WarTextAreaWrap } from './text-area-helpers.js';
import type { WarTextAreaSize, WarTextAreaVariant } from './text-area-presentation-helpers.js';

// ---------------------------------------------------------------------------
// F08 — Typed API, Slots & Event Map
// ---------------------------------------------------------------------------

export const TEXT_AREA_SLOTS = Object.freeze([
  'label',
  'tooltip',
  'empty',
  'prefix',
  'suffix',
  'header',
  'footer',
  'actions',
] as const);

export type WarTextAreaSlotName = (typeof TEXT_AREA_SLOTS)[number];

/** Every custom event fired by `WarTextArea` with its typed `CustomEvent<Detail>`. */
export interface WarTextAreaEventMap {
  'war-change': CustomEvent<WarTextAreaChangeDetail>;
  'war-text-area-input': CustomEvent<WarTextAreaInputDetail>;
  'war-text-area-change': CustomEvent<WarTextAreaChangeDetail>;
  'war-text-area-focus': CustomEvent<WarTextAreaFocusDetail>;
  'war-text-area-blur': CustomEvent<WarTextAreaFocusDetail>;
  'war-text-area-select': CustomEvent<WarTextAreaSelectDetail>;
  'war-text-area-reset': CustomEvent<WarTextAreaResetDetail>;
  'war-text-area-resize': CustomEvent<WarTextAreaResizeDetail>;
  'war-text-area-validate': CustomEvent<WarTextAreaValidateDetail>;
  'war-text-area-invalid': CustomEvent<WarTextAreaInvalidDetail>;
  'war-text-area-history': CustomEvent<WarTextAreaHistoryDetail>;
  'war-text-area-mention-query': CustomEvent<WarTextAreaMentionQueryDetail>;
  'war-text-area-mention-select': CustomEvent<WarTextAreaMentionSelectDetail>;
  'war-text-area-emoji-select': CustomEvent<WarTextAreaEmojiSelectDetail>;
  'war-text-area-snippet-insert': CustomEvent<WarTextAreaSnippetInsertDetail>;
  'war-text-area-find': CustomEvent<WarTextAreaFindDetail>;
  'war-text-area-replace': CustomEvent<WarTextAreaReplaceDetail>;
  'war-text-area-paste': CustomEvent<WarTextAreaPasteDetail>;
  'war-text-area-drop': CustomEvent<WarTextAreaDropDetail>;
  'war-text-area-dictation': CustomEvent<WarTextAreaDictationDetail>;
  'war-text-area-speak': CustomEvent<WarTextAreaSpeakDetail>;
  'war-text-area-clear': CustomEvent<WarTextAreaClearDetail>;
  'war-text-area-copy': CustomEvent<WarTextAreaCopyDetail>;
  'war-text-area-fullscreen': CustomEvent<WarTextAreaFullscreenDetail>;
  'war-text-area-toolbar-action': CustomEvent<WarTextAreaToolbarActionDetail>;
  'war-text-area-send': CustomEvent<WarTextAreaSendDetail>;
  'war-text-area-attachments-change': CustomEvent<WarTextAreaAttachmentsChangeDetail>;
  'war-text-area-draft-save': CustomEvent<WarTextAreaDraftSaveDetail>;
  'war-text-area-draft-restore': CustomEvent<WarTextAreaDraftRestoreDetail>;
  'war-text-area-draft-clear': CustomEvent<WarTextAreaDraftClearDetail>;
  'war-text-area-save-retry': CustomEvent<WarTextAreaSaveRetryDetail>;
  'war-text-area-attachment-error': CustomEvent<WarTextAreaAttachmentErrorDetail>;
  'war-text-area-image-paste': CustomEvent<WarTextAreaImagePasteDetail>;
  'war-text-area-annotations-change': CustomEvent<WarTextAreaAnnotationsChangeDetail>;
  'war-text-area-annotation-select': CustomEvent<WarTextAreaAnnotationSelectDetail>;
  'war-text-area-annotation-reply': CustomEvent<WarTextAreaAnnotationReplyDetail>;
  'war-text-area-version-save': CustomEvent<WarTextAreaVersionSaveDetail>;
  'war-text-area-version-restore': CustomEvent<WarTextAreaVersionRestoreDetail>;
  'war-text-area-remote-change': CustomEvent<WarTextAreaRemoteChangeDetail>;
  'war-text-area-mentions-change': CustomEvent<WarTextAreaMentionsChangeDetail>;
  'war-text-area-transform': CustomEvent<WarTextAreaTransformDetail>;
  'war-text-area-import': CustomEvent<WarTextAreaImportDetail>;
  'war-text-area-export': CustomEvent<WarTextAreaExportDetail>;
  'war-text-area-recent-select': CustomEvent<WarTextAreaRecentSelectDetail>;
  'war-text-area-recent-clear': CustomEvent<WarTextAreaRecentClearDetail>;
  'war-text-area-preview-change': CustomEvent<WarTextAreaPreviewChangeDetail>;
  'war-text-area-sms-change': CustomEvent<WarTextAreaSmsChangeDetail>;
  'war-text-area-send-blocked': CustomEvent<WarTextAreaSendBlockedDetail>;
  'war-text-area-review-change': CustomEvent<WarTextAreaReviewChangeDetail>;
  'war-text-area-note-change': CustomEvent<WarTextAreaNoteChangeDetail>;
  'war-text-area-language-change': CustomEvent<WarTextAreaLanguageChangeDetail>;
  'war-text-area-translations-change': CustomEvent<WarTextAreaTranslationsChangeDetail>;
  'war-text-area-inline-save': CustomEvent<WarTextAreaInlineSaveDetail>;
  'war-text-area-inline-cancel': CustomEvent<WarTextAreaInlineCancelDetail>;
  'war-text-area-keydown': CustomEvent<WarTextAreaKeydownDetail>;
  'war-text-area-announce': CustomEvent<WarTextAreaAnnounceDetail>;
  'war-text-area-change-summary': CustomEvent<WarTextAreaChangeSummaryDetail>;
  'war-text-area-localechange': CustomEvent<WarTextAreaLocaleChangeDetail>;
  'war-text-area-perf': CustomEvent<WarTextAreaPerfDetail>;
  'war-text-area-incremental-update': CustomEvent<WarTextAreaIncrementalUpdateDetail>;
  'war-text-area-feature-load': CustomEvent<WarTextAreaFeatureLoadDetail>;
  'war-text-area-error': CustomEvent<WarTextAreaErrorDetail>;
  'war-text-area-retry': CustomEvent<WarTextAreaRetryDetail>;
  'war-text-area-container-resize': CustomEvent<WarTextAreaContainerResizeDetail>;
}

export type WarTextAreaEventName = keyof WarTextAreaEventMap;

export type WarTextAreaEventDetail<K extends WarTextAreaEventName> =
  WarTextAreaEventMap[K] extends CustomEvent<infer TDetail> ? TDetail : never;

/** Event names in canonical order for generic listeners, tooling, and documentation. */
export const textAreaEventNames: readonly WarTextAreaEventName[] = Object.freeze([
  'war-change',
  'war-text-area-input',
  'war-text-area-change',
  'war-text-area-focus',
  'war-text-area-blur',
  'war-text-area-select',
  'war-text-area-reset',
  'war-text-area-resize',
  'war-text-area-validate',
  'war-text-area-invalid',
  'war-text-area-history',
  'war-text-area-mention-query',
  'war-text-area-mention-select',
  'war-text-area-emoji-select',
  'war-text-area-snippet-insert',
  'war-text-area-find',
  'war-text-area-replace',
  'war-text-area-paste',
  'war-text-area-drop',
  'war-text-area-dictation',
  'war-text-area-speak',
  'war-text-area-clear',
  'war-text-area-copy',
  'war-text-area-fullscreen',
  'war-text-area-toolbar-action',
  'war-text-area-send',
  'war-text-area-attachments-change',
  'war-text-area-draft-save',
  'war-text-area-draft-restore',
  'war-text-area-draft-clear',
  'war-text-area-save-retry',
  'war-text-area-attachment-error',
  'war-text-area-image-paste',
  'war-text-area-annotations-change',
  'war-text-area-annotation-select',
  'war-text-area-annotation-reply',
  'war-text-area-version-save',
  'war-text-area-version-restore',
  'war-text-area-remote-change',
  'war-text-area-mentions-change',
  'war-text-area-transform',
  'war-text-area-import',
  'war-text-area-export',
  'war-text-area-recent-select',
  'war-text-area-recent-clear',
  'war-text-area-preview-change',
  'war-text-area-sms-change',
  'war-text-area-send-blocked',
  'war-text-area-review-change',
  'war-text-area-note-change',
  'war-text-area-language-change',
  'war-text-area-translations-change',
  'war-text-area-inline-save',
  'war-text-area-inline-cancel',
  'war-text-area-keydown',
  'war-text-area-announce',
  'war-text-area-change-summary',
  'war-text-area-localechange',
  'war-text-area-perf',
  'war-text-area-incremental-update',
  'war-text-area-feature-load',
  'war-text-area-error',
  'war-text-area-retry',
  'war-text-area-container-resize',
]);

/** Subscribes to any `WarTextArea` event with typed `CustomEvent<Detail>` inference. */
export function listenTextArea<K extends WarTextAreaEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarTextAreaEventMap[K]) => void,
  options?: AddEventListenerOptions,
): () => void {
  const handler = (event: Event): void => {
    listener(event as WarTextAreaEventMap[K]);
  };
  element.addEventListener(name, handler, options);
  return () => element.removeEventListener(name, handler, options);
}

// ---------------------------------------------------------------------------
// F09 — Data Adapters & Model Binding
// ---------------------------------------------------------------------------

/** Normalized model bound to a `WarTextArea`, independent of host data shape. */
export interface WarTextAreaBinding<TMeta = unknown> {
  value?: string;
  defaultValue?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  success?: string;
  warn?: string;
  maxLength?: number;
  rows?: number;
  variant?: WarTextAreaVariant;
  size?: WarTextAreaSize;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  data?: TMeta;
}

/** Converts an arbitrary host data shape to `WarTextAreaBinding` and back. */
export interface WarTextAreaAdapter<TData, TMeta = unknown> {
  toModel(data: TData): WarTextAreaBinding<TMeta>;
  fromModel(model: WarTextAreaBinding<TMeta>, previous: TData): TData;
}

/** Adapts a nullable or optional string value cleanly. */
export function textAreaStringAdapter(): WarTextAreaAdapter<string | null | undefined> {
  return {
    toModel: (value) => (value == null ? {} : { value }),
    fromModel: (model, previous) =>
      model.value !== undefined ? model.value : (previous ?? ''),
  };
}

export interface WarTextAreaRowAdapterFields<TRow extends object> {
  value: keyof TRow;
  label?: keyof TRow;
  placeholder?: keyof TRow;
  disabled?: keyof TRow;
  readOnly?: keyof TRow;
  required?: keyof TRow;
  error?: keyof TRow;
  hint?: keyof TRow;
  maxLength?: keyof TRow;
}

/** Adapts a flat row/record object while preserving every unmapped property. */
export function textAreaRowAdapter<TRow extends object>(
  fields: WarTextAreaRowAdapterFields<TRow>,
): WarTextAreaAdapter<TRow, TRow> {
  return {
    toModel(row) {
      const model: WarTextAreaBinding<TRow> = { data: row };
      const rawValue = row[fields.value];
      if (typeof rawValue === 'string') model.value = rawValue;
      else if (rawValue == null) model.value = '';
      else model.value = String(rawValue);

      if (fields.label !== undefined) {
        const v = row[fields.label];
        if (typeof v === 'string') model.label = v;
      }
      if (fields.placeholder !== undefined) {
        const v = row[fields.placeholder];
        if (typeof v === 'string') model.placeholder = v;
      }
      if (fields.disabled !== undefined) {
        const v = row[fields.disabled];
        if (typeof v === 'boolean') model.disabled = v;
      }
      if (fields.readOnly !== undefined) {
        const v = row[fields.readOnly];
        if (typeof v === 'boolean') model.readOnly = v;
      }
      if (fields.required !== undefined) {
        const v = row[fields.required];
        if (typeof v === 'boolean') model.required = v;
      }
      if (fields.error !== undefined) {
        const v = row[fields.error];
        if (typeof v === 'string') model.error = v;
      }
      if (fields.hint !== undefined) {
        const v = row[fields.hint];
        if (typeof v === 'string') model.hint = v;
      }
      if (fields.maxLength !== undefined) {
        const v = row[fields.maxLength];
        if (typeof v === 'number') model.maxLength = v;
      }
      return model;
    },
    fromModel(model, previous) {
      const next: TRow = { ...previous };
      if (model.value !== undefined) {
        next[fields.value] = model.value as TRow[keyof TRow];
      }
      if (fields.label !== undefined && model.label !== undefined) {
        next[fields.label] = model.label as TRow[keyof TRow];
      }
      if (fields.placeholder !== undefined && model.placeholder !== undefined) {
        next[fields.placeholder] = model.placeholder as TRow[keyof TRow];
      }
      if (fields.disabled !== undefined && model.disabled !== undefined) {
        next[fields.disabled] = model.disabled as TRow[keyof TRow];
      }
      if (fields.readOnly !== undefined && model.readOnly !== undefined) {
        next[fields.readOnly] = model.readOnly as TRow[keyof TRow];
      }
      if (fields.required !== undefined && model.required !== undefined) {
        next[fields.required] = model.required as TRow[keyof TRow];
      }
      if (fields.error !== undefined && model.error !== undefined) {
        next[fields.error] = model.error as TRow[keyof TRow];
      }
      if (fields.hint !== undefined && model.hint !== undefined) {
        next[fields.hint] = model.hint as TRow[keyof TRow];
      }
      if (fields.maxLength !== undefined && model.maxLength !== undefined) {
        next[fields.maxLength] = model.maxLength as TRow[keyof TRow];
      }
      return next;
    },
  };
}

function readNestedPath(root: unknown, path: readonly string[]): unknown {
  let current: unknown = root;
  for (const segment of path) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

function writeNestedPath<T extends object>(
  root: T,
  path: readonly string[],
  value: unknown,
): T {
  if (path.length === 0) return root;
  const clone = { ...(root as Record<string, unknown>) };
  let cursor: Record<string, unknown> = clone;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]!;
    const existing = cursor[key];
    cursor[key] =
      existing != null && typeof existing === 'object' && !Array.isArray(existing)
        ? { ...(existing as Record<string, unknown>) }
        : {};
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[path[path.length - 1]!] = value;
  return clone as T;
}

export interface WarTextAreaApiResponseAdapterOptions {
  /** Dot-separated path to the text value (for example `data.attributes.body`). */
  valuePath: string;
  /** Optional dot-separated path to a field label. */
  labelPath?: string;
  /** Optional dot-separated path to a validation error string. */
  errorPath?: string;
  /** Optional dot-separated path to a hint string. */
  hintPath?: string;
}

/** Adapts nested API response envelopes immutably via dot-separated paths. */
export function textAreaApiResponseAdapter<TResponse extends object>(
  options: WarTextAreaApiResponseAdapterOptions,
): WarTextAreaAdapter<TResponse, TResponse> {
  const valueSegments = options.valuePath.split('.').filter(Boolean);
  const labelSegments = options.labelPath?.split('.').filter(Boolean);
  const errorSegments = options.errorPath?.split('.').filter(Boolean);
  const hintSegments = options.hintPath?.split('.').filter(Boolean);

  return {
    toModel(response) {
      const model: WarTextAreaBinding<TResponse> = { data: response };
      const raw = readNestedPath(response, valueSegments);
      model.value =
        raw == null
          ? ''
          : typeof raw === 'string'
            ? raw
            : typeof raw === 'number' || typeof raw === 'boolean'
              ? String(raw)
              : '';
      if (labelSegments?.length) {
        const v = readNestedPath(response, labelSegments);
        if (typeof v === 'string') model.label = v;
      }
      if (errorSegments?.length) {
        const v = readNestedPath(response, errorSegments);
        if (typeof v === 'string') model.error = v;
      }
      if (hintSegments?.length) {
        const v = readNestedPath(response, hintSegments);
        if (typeof v === 'string') model.hint = v;
      }
      return model;
    },
    fromModel(model, previous) {
      let next = previous;
      if (model.value !== undefined) {
        next = writeNestedPath(next, valueSegments, model.value);
      }
      if (labelSegments?.length && model.label !== undefined) {
        next = writeNestedPath(next, labelSegments, model.label);
      }
      if (errorSegments?.length && model.error !== undefined) {
        next = writeNestedPath(next, errorSegments, model.error);
      }
      if (hintSegments?.length && model.hint !== undefined) {
        next = writeNestedPath(next, hintSegments, model.hint);
      }
      return next;
    },
  };
}

/** Creates a custom two-way adapter from `read` and `write` functions. */
export function textAreaDataAdapter<TData, TMeta = unknown>(
  read: (data: TData) => WarTextAreaBinding<TMeta> | undefined,
  write: (data: TData, model: WarTextAreaBinding<TMeta>) => TData,
): WarTextAreaAdapter<TData, TMeta> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

/** Applies defined binding fields onto a `WarTextArea` instance; absent fields are left untouched. */
export function applyTextAreaBinding<TMeta = unknown>(
  element: WarTextArea,
  model: WarTextAreaBinding<TMeta>,
): void {
  if (model.defaultValue !== undefined) element.defaultValue = model.defaultValue;
  if (model.value !== undefined) element.value = model.value;
  if (model.name !== undefined) element.name = model.name;
  if (model.label !== undefined) element.label = model.label;
  if (model.placeholder !== undefined) element.placeholder = model.placeholder;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.readOnly !== undefined) element.readOnly = model.readOnly;
  if (model.required !== undefined) element.required = model.required;
  if (model.error !== undefined) element.error = model.error;
  if (model.hint !== undefined) element.hint = model.hint;
  if (model.success !== undefined) element.success = model.success;
  if (model.warn !== undefined) element.warn = model.warn;
  if (model.maxLength !== undefined) element.maxLength = model.maxLength;
  if (model.rows !== undefined) element.rows = model.rows;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.size !== undefined) element.size = model.size;
  if (model.locale !== undefined) element.locale = model.locale;
  if (model.dir !== undefined) element.dir = model.dir;
}

/** Extracts the current `WarTextAreaBinding` from a `WarTextArea` instance. */
export function readTextAreaBinding(element: WarTextArea): WarTextAreaBinding {
  return {
    value: element.value,
    defaultValue: element.defaultValue,
    name: element.name,
    label: element.label,
    placeholder: element.placeholder,
    disabled: element.disabled,
    readOnly: element.readOnly,
    required: element.required,
    error: element.error,
    hint: element.hint,
    success: element.success,
    warn: element.warn,
    maxLength: element.maxLength,
    rows: element.rows,
    variant: element.variant,
    size: element.size,
    locale: element.locale,
  };
}

/** Connects a `WarTextArea` element to a data adapter with two-way synchronization. */
export function bindTextAreaAdapter<TData, TMeta = unknown>(
  element: WarTextArea,
  adapter: WarTextAreaAdapter<TData, TMeta>,
  initialData: TData,
  onChange?: (nextData: TData, model: WarTextAreaBinding<TMeta>) => void,
): {
  setData(data: TData): void;
  getData(): TData;
  destroy(): void;
} {
  let current = initialData;
  const syncFromData = (data: TData): void => {
    current = data;
    applyTextAreaBinding(element, adapter.toModel(data));
  };
  syncFromData(initialData);

  const handleUpdate = (): void => {
    const model = readTextAreaBinding(element) as WarTextAreaBinding<TMeta>;
    current = adapter.fromModel(model, current);
    onChange?.(current, model);
  };

  const stopInput = listenTextArea(element, 'war-text-area-input', handleUpdate);
  const stopChange = listenTextArea(element, 'war-change', handleUpdate);

  return {
    setData: syncFromData,
    getData: () => {
      const model = readTextAreaBinding(element) as WarTextAreaBinding<TMeta>;
      current = adapter.fromModel(model, current);
      return current;
    },
    destroy: () => {
      stopInput();
      stopChange();
    },
  };
}

// ---------------------------------------------------------------------------
// F06 — Forms & State Store Integration
// ---------------------------------------------------------------------------

export interface WarTextAreaFormSnapshot {
  readonly value: string;
  readonly defaultValue: string;
  readonly dirty: boolean;
  readonly pristine: boolean;
  readonly touched: boolean;
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly hasPendingExternalUpdate: boolean;
}

export interface WarTextAreaFormBindingOptions {
  initialValue?: string;
  deferExternalUpdates?: boolean;
  onChange?: (snapshot: WarTextAreaFormSnapshot) => void;
  onExternalDeferred?: (pendingValue: string) => void;
}

export interface WarTextAreaFormRecipe {
  readonly id: 'react-hook-form' | 'angular-reactive-forms' | 'vue-pinia' | 'blazor-editform';
  readonly framework: 'react' | 'angular' | 'vue' | 'blazor';
  readonly title: string;
  readonly apiSurface: string;
  readonly snippet: string;
}

export const TEXT_AREA_FORM_RECIPES: readonly WarTextAreaFormRecipe[] = Object.freeze([
  {
    id: 'react-hook-form',
    framework: 'react',
    title: 'React Hook Form (Controller / register)',
    apiSurface: 'Controller, register',
    snippet: `<Controller name="bio" control={control} render={({ field, fieldState }) => (
  <WarTextArea
    name={field.name}
    value={field.value}
    error={fieldState.error?.message}
    deferExternalUpdates
    onChange={(e) => field.onChange(e.detail.value)}
    onTextAreaBlur={() => field.onBlur()}
  />
)} />`,
  },
  {
    id: 'angular-reactive-forms',
    framework: 'angular',
    title: 'Angular Reactive Forms (FormControl / ngModel)',
    apiSurface: 'FormControl, ngModel',
    snippet: `<war-text-area-angular
  [formControl]="bioControl"
  [deferExternalUpdates]="true"
  [error]="bioControl.invalid && bioControl.touched ? 'Required' : ''"
></war-text-area-angular>`,
  },
  {
    id: 'vue-pinia',
    framework: 'vue',
    title: 'Vue 3 v-model & Pinia Store',
    apiSurface: 'v-model, @change',
    snippet: `<WarTextArea
  v-model="store.notes"
  :defer-external-updates="true"
  @change="store.markDirty()"
/>`,
  },
  {
    id: 'blazor-editform',
    framework: 'blazor',
    title: 'Blazor EditForm & DataAnnotations',
    apiSurface: '@bind-Value, ValidationMessage',
    snippet: `<EditForm Model="@model" OnValidSubmit="@HandleSubmit">
  <DataAnnotationsValidator />
  <WarTextArea @bind-Value="model.Bio" DeferExternalUpdates="true" />
</EditForm>`,
  },
]);

/**
 * Connects a `WarTextArea` instance to a form library or external state store,
 * synchronizing values, dirty/touched state, resets, and deferred external updates
 * so outside updates never overwrite active user edits.
 */
export function createTextAreaFormBinding(
  element: WarTextArea,
  options: WarTextAreaFormBindingOptions = {},
): {
  getSnapshot(): WarTextAreaFormSnapshot;
  setValue(value: string): void;
  applyExternalUpdate(value: string): boolean;
  flushExternalUpdate(): boolean;
  reset(nextDefault?: string): void;
  destroy(): void;
} {
  if (options.deferExternalUpdates !== undefined) {
    element.deferExternalUpdates = options.deferExternalUpdates;
  } else {
    element.deferExternalUpdates = true;
  }
  if (options.initialValue !== undefined) {
    element.defaultValue = options.initialValue;
    element.value = options.initialValue;
  }

  const readSnapshot = (): WarTextAreaFormSnapshot => {
    const state = element.getState();
    return {
      value: state.value,
      defaultValue: state.defaultValue,
      dirty: state.dirty,
      pristine: state.pristine,
      touched: state.touched,
      valid: state.valid,
      errors: state.errors,
      hasPendingExternalUpdate: element.hasPendingExternalUpdate,
    };
  };

  const notify = (): void => {
    options.onChange?.(readSnapshot());
  };

  const stopInput = listenTextArea(element, 'war-text-area-input', notify);
  const stopChange = listenTextArea(element, 'war-change', notify);
  const stopBlur = listenTextArea(element, 'war-text-area-blur', notify);
  const stopReset = listenTextArea(element, 'war-text-area-reset', notify);

  return {
    getSnapshot: readSnapshot,
    setValue(value: string) {
      element.setValue(value);
      notify();
    },
    applyExternalUpdate(value: string) {
      const applied = element.applyExternalUpdate(value);
      if (!applied && element.pendingExternalUpdateValue !== undefined) {
        options.onExternalDeferred?.(element.pendingExternalUpdateValue);
      }
      notify();
      return applied;
    },
    flushExternalUpdate() {
      const flushed = element.flushExternalUpdate();
      notify();
      return flushed;
    },
    reset(nextDefault?: string) {
      if (nextDefault !== undefined) {
        element.defaultValue = nextDefault;
      }
      element.reset();
      notify();
    },
    destroy() {
      stopInput();
      stopChange();
      stopBlur();
      stopReset();
    },
  };
}

// ---------------------------------------------------------------------------
// F07 — Deterministic SSR Markup & Hydration
// ---------------------------------------------------------------------------

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtmlAttr(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export interface WarTextAreaSsrOptions {
  tag?: string;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  label?: string;
  labelPlacement?: WarTextAreaLabelPlacement;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  showCount?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  variant?: WarTextAreaVariant;
  size?: WarTextAreaSize;
  resize?: WarTextAreaResize;
  wrap?: WarTextAreaWrap;
  error?: string;
  hint?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  prefix?: string;
  suffix?: string;
  empty?: string;
  /** Emits an accessible light-DOM fallback slot for pre-script / static environments. */
  staticFallback?: boolean;
}

/**
 * Generates deterministic, locale-independent server HTML for `<war-text-area>`
 * that renders readable light DOM and hydrates without mismatch or flicker.
 */
export function renderTextAreaHtml(options: WarTextAreaSsrOptions): string {
  const safeTag =
    (options.tag ?? 'war-text-area').replace(/[^a-z0-9-]/gi, '') || 'war-text-area';
  const attrs: string[] = [];
  if (options.id !== undefined) attrs.push(`id="${escapeHtmlAttr(options.id)}"`);
  if (options.name !== undefined) attrs.push(`name="${escapeHtmlAttr(options.name)}"`);
  if (options.value !== undefined) attrs.push(`value="${escapeHtmlAttr(options.value)}"`);
  if (options.defaultValue !== undefined) {
    attrs.push(`default-value="${escapeHtmlAttr(options.defaultValue)}"`);
  }
  if (options.label !== undefined) attrs.push(`label="${escapeHtmlAttr(options.label)}"`);
  if (options.labelPlacement !== undefined) {
    attrs.push(`label-placement="${escapeHtmlAttr(options.labelPlacement)}"`);
  }
  if (options.placeholder !== undefined) {
    attrs.push(`placeholder="${escapeHtmlAttr(options.placeholder)}"`);
  }
  if (options.rows !== undefined) attrs.push(`rows="${String(options.rows)}"`);
  if (options.maxLength !== undefined) {
    attrs.push(`max-length="${String(options.maxLength)}"`);
  }
  if (options.showCount) attrs.push('show-count');
  if (options.disabled) attrs.push('disabled');
  if (options.readOnly) attrs.push('readonly');
  if (options.required) attrs.push('required');
  if (options.variant !== undefined) {
    attrs.push(`variant="${escapeHtmlAttr(options.variant)}"`);
  }
  if (options.size !== undefined) attrs.push(`size="${escapeHtmlAttr(options.size)}"`);
  if (options.resize !== undefined) {
    attrs.push(`resize="${escapeHtmlAttr(options.resize)}"`);
  }
  if (options.wrap !== undefined) attrs.push(`wrap="${escapeHtmlAttr(options.wrap)}"`);
  if (options.error !== undefined) attrs.push(`error="${escapeHtmlAttr(options.error)}"`);
  if (options.hint !== undefined) attrs.push(`hint="${escapeHtmlAttr(options.hint)}"`);
  if (options.lang !== undefined) attrs.push(`lang="${escapeHtmlAttr(options.lang)}"`);
  if (options.dir !== undefined) attrs.push(`dir="${escapeHtmlAttr(options.dir)}"`);

  const children: string[] = [];
  if (options.label !== undefined) {
    children.push(`<span slot="label">${escapeHtmlAttr(options.label)}</span>`);
  }
  if (options.prefix !== undefined) {
    children.push(`<span slot="prefix">${escapeHtmlAttr(options.prefix)}</span>`);
  }
  if (options.suffix !== undefined) {
    children.push(`<span slot="suffix">${escapeHtmlAttr(options.suffix)}</span>`);
  }
  if (options.empty !== undefined) {
    children.push(`<span slot="empty">${escapeHtmlAttr(options.empty)}</span>`);
  }
  if (options.staticFallback) {
    const fallbackValue = escapeHtmlAttr(options.value ?? options.defaultValue ?? '');
    const fallbackLabel = options.label ? ` aria-label="${escapeHtmlAttr(options.label)}"` : '';
    const fallbackName = options.name ? ` name="${escapeHtmlAttr(options.name)}"` : '';
    const fallbackDisabled = options.disabled ? ' disabled' : '';
    const fallbackReadOnly = options.readOnly ? ' readonly' : '';
    children.push(
      `<textarea data-war-ssr-fallback${fallbackName}${fallbackLabel}${fallbackDisabled}${fallbackReadOnly}>${fallbackValue}</textarea>`,
    );
  }

  const attrPart = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
  return `<${safeTag}${attrPart}>${children.join('')}</${safeTag}>`;
}

// ---------------------------------------------------------------------------
// F10 — Portal Container Resolution
// ---------------------------------------------------------------------------

/** Resolves a `HTMLElement` or CSS selector container safely for popup portals. */
export function resolvePortalContainer(
  container: HTMLElement | string | null | undefined,
  doc: Document,
): HTMLElement | null {
  if (!container) return null;
  if (typeof container === 'string') {
    return doc.querySelector<HTMLElement>(container);
  }
  return container.isConnected ? container : container;
}

// ---------------------------------------------------------------------------
// F11 — Lazy Loading, Tree-Shaking & CDN Metadata
// ---------------------------------------------------------------------------

export interface WarTextAreaBundleModuleInfo {
  readonly id: string;
  readonly entry: string;
  readonly summary: string;
  readonly estimatedKb: number;
}

export const WAR_TEXT_AREA_BUNDLE_MODULES: readonly WarTextAreaBundleModuleInfo[] =
  Object.freeze([
    {
      id: 'core',
      entry: '@warlockcode/warui/components/text-area/war-text-area.js',
      summary: 'Core <war-text-area> element, validation, sizing, and forms',
      estimatedKb: 18,
    },
    {
      id: 'editing',
      entry: '@warlockcode/warui/components/text-area/text-area-editing-helpers.js',
      summary: 'Undo/redo history, mentions, emoji, snippets, find/replace',
      estimatedKb: 6,
    },
    {
      id: 'collaboration',
      entry: '@warlockcode/warui/components/text-area/text-area-collaboration-helpers.js',
      summary: 'Drafts, annotations, versions, diffing, remote cursors, transforms',
      estimatedKb: 5,
    },
    {
      id: 'theming',
      entry: '@warlockcode/warui/components/text-area/text-area-theming-helpers.js',
      summary: 'Dynamic palettes, token exports, contrast checks, font scales',
      estimatedKb: 4,
    },
    {
      id: 'i18n',
      entry: '@warlockcode/warui/components/text-area/text-area-i18n-helpers.js',
      summary: 'Locale formatting, plural rules, bidi, vertical scripts',
      estimatedKb: 3,
    },
    {
      id: 'framework',
      entry: '@warlockcode/warui/components/text-area/text-area-framework-helpers.js',
      summary: 'Adapters, SSR markup, typed event map, lazy loader',
      estimatedKb: 3,
    },
    {
      id: 'testing',
      entry: '@warlockcode/warui/components/text-area/text-area-testing-helpers.js',
      summary: 'Framework-agnostic and per-framework testing utilities',
      estimatedKb: 2,
    },
  ]);

/** Builds a CDN ES module URL for no-build script/importmap usage. */
export function getTextAreaCdnUrl(options?: {
  version?: string;
  cdn?: 'esm.sh' | 'unpkg' | 'jsdelivr';
  entry?: string;
}): string {
  const version = options?.version ?? 'latest';
  const entry = options?.entry ?? 'dist/components/text-area/war-text-area.js';
  const cdn = options?.cdn ?? 'esm.sh';
  if (cdn === 'unpkg') {
    return `https://unpkg.com/@warlockcode/warui@${version}/${entry}`;
  }
  if (cdn === 'jsdelivr') {
    return `https://cdn.jsdelivr.net/npm/@warlockcode/warui@${version}/${entry}`;
  }
  return `https://esm.sh/@warlockcode/warui@${version}/${entry}`;
}

/** Lazily imports and registers `<war-text-area>` (or `<prefix>-text-area`) on demand. */
export async function loadWarTextArea(options?: {
  prefix?: string;
  registry?: CustomElementRegistry;
}): Promise<string> {
  const mod = await import('./war-text-area.js');
  return mod.registerWarTextArea(options);
}
