import { WarCopyButton, type WarCopyFormat } from './war-copy-button.js';
import { type WarCopyButtonBinding, applyCopyButtonBinding, createCopyButtonListener, applyCopyButtonDefinition, applyCopyButtonRegistration } from './copy-framework-bindings.js';

/** Form / external store binding handle for `<war-copy-button>`. */
export interface WarCopyFormBinding {
  readonly dirty: boolean;
  readonly copyCount: number;
  readonly lastCopied: string | undefined;
  sync(patch: WarCopyButtonBinding): void;
  reset(initial?: WarCopyButtonBinding): void;
  destroy(): void;
}


/** The state reported to the change callback of a copy button binding. */
type CopyBindingChange = { dirty: boolean; copyCount: number; lastCopied: string | undefined };

/**
 * Connects a `<war-copy-button>` to a form library or state store:
 * tracks dirty state after copies, applies external updates cleanly, and supports resets.
 */
export function createCopyButtonFormBinding(
  element: WarCopyButton,
  initial: WarCopyButtonBinding = {},
  onChange?: (state: CopyBindingChange) => void,
): WarCopyFormBinding {
  let baseline: WarCopyButtonBinding = { ...initial };
  let isDirty = false;
  let copyCount = 0;
  let lastCopied: string | undefined;

  applyCopyButtonBinding(element, baseline);

  const notify = (): void => {
    onChange?.({ dirty: isDirty, copyCount, lastCopied });
  };

  const stopSuccess = createCopyButtonListener(element, 'war-copy-success', (ev) => {
    isDirty = true;
    copyCount += 1;
    lastCopied = ev.detail.text;
    notify();
  });

  return {
    get dirty() {
      return isDirty;
    },
    get copyCount() {
      return copyCount;
    },
    get lastCopied() {
      return lastCopied;
    },
    sync(patch: WarCopyButtonBinding) {
      applyCopyButtonBinding(element, patch);
    },
    reset(nextInitial?: WarCopyButtonBinding) {
      if (nextInitial) baseline = { ...nextInitial };
      isDirty = false;
      copyCount = 0;
      lastCopied = undefined;
      applyCopyButtonBinding(element, baseline);
      element.reset({ count: true });
      notify();
    },
    destroy() {
      stopSuccess();
    },
  };
}


/** Creates a copy button element and returns it with its destroy function. */
export function createCopyButtonMount(
  container: Element,
  model: WarCopyButtonBinding = {},
  options?: {
    prefix?: string;
    tagName?: string;
    registry?: CustomElementRegistry;
    labelText?: string;
  },
): { element: WarCopyButton; tagName: string; destroy: () => void } {
  const tagName = options?.tagName
    ? applyCopyButtonDefinition(options.tagName, { registry: options.registry })
    : applyCopyButtonRegistration({
        prefix: options?.prefix,
        registry: options?.registry,
      });
  const element = container.ownerDocument.createElement(
    tagName,
  ) as WarCopyButton;
  if (options?.labelText !== undefined) {
    element.textContent = options.labelText;
  }
  applyCopyButtonBinding(element, model);
  container.append(element);
  return {
    element,
    tagName,
    destroy: () => element.remove(),
  };
}


/** Bidirectional data adapter connecting arbitrary legacy/API shapes to `WarCopyButtonBinding`. */
export interface WarCopyDataAdapter<T> {
  readonly name: string;
  toModel(input: T): WarCopyButtonBinding;
  fromModel(model: WarCopyButtonBinding): T;
}


/** Creates a reusable custom bidirectional data adapter. */
export function createCopyAdapter<T>(
  adapter: WarCopyDataAdapter<T>,
): WarCopyDataAdapter<T> {
  return Object.freeze({ ...adapter });
}


export interface FlatRowRecord {
  id?: string;
  text?: string | null;
  title?: string | null;
  mime?: string | null;
  secret?: boolean;
}


/** Adapts flat table/CSV-like row objects `{ id, text, title, mime, secret }`. */
export const flatRowCopyAdapter: WarCopyDataAdapter<FlatRowRecord> =
  createCopyAdapter<FlatRowRecord>({
    name: 'flat-row',
    toModel(row) {
      const value = row?.text == null ? '' : String(row.text);
      const format: WarCopyFormat =
        row?.mime === 'text/html'
          ? 'html'
          : row?.mime === 'text/csv'
            ? 'csv'
            : row?.mime === 'text/tab-separated-values'
              ? 'tsv'
              : 'text';
      return {
        value,
        label: row?.title ?? undefined,
        format,
        sensitive: Boolean(row?.secret),
      };
    },
    fromModel(model) {
      const mime =
        model.format === 'html'
          ? 'text/html'
          : model.format === 'csv'
            ? 'text/csv'
            : model.format === 'tsv'
              ? 'text/tab-separated-values'
              : 'text/plain';
      return {
        text: model.value ?? '',
        title: model.label ?? null,
        mime,
        secret: Boolean(model.sensitive),
      };
    },
  });


export interface NestedObjectRecord {
  meta?: { label?: string; language?: string; sensitive?: boolean };
  payload?: { content?: string | null; format?: WarCopyFormat };
}


/** Adapts nested domain objects `{ meta: { label, language }, payload: { content, format } }`. */
export const nestedObjectCopyAdapter: WarCopyDataAdapter<NestedObjectRecord> =
  createCopyAdapter<NestedObjectRecord>({
    name: 'nested-object',
    toModel(record) {
      return {
        value: record?.payload?.content ?? '',
        format: record?.payload?.format ?? 'text',
        label: record?.meta?.label,
        language: record?.meta?.language,
        sensitive: Boolean(record?.meta?.sensitive),
      };
    },
    fromModel(model) {
      return {
        meta: {
          label: model.label,
          language: model.language,
          sensitive: Boolean(model.sensitive),
        },
        payload: {
          content: model.value ?? '',
          format: model.format ?? 'text',
        },
      };
    },
  });
