import type {
  WarTextAreaAdapter,
  WarTextAreaBinding,
} from './text-area-framework-adapters.js';

function getNestedPath(root: unknown, path: readonly string[]): unknown {
  let current: unknown = root;
  for (const segment of path) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

function getWriteNestedPath<T extends object>(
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
      existing != null &&
      typeof existing === 'object' &&
      !Array.isArray(existing)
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
export function createTextAreaApiResponseAdapter<TResponse extends object>(
  options: WarTextAreaApiResponseAdapterOptions,
): WarTextAreaAdapter<TResponse, TResponse> {
  const valueSegments = options.valuePath.split('.').filter(Boolean);
  const labelSegments = options.labelPath?.split('.').filter(Boolean);
  const errorSegments = options.errorPath?.split('.').filter(Boolean);
  const hintSegments = options.hintPath?.split('.').filter(Boolean);

  return {
    toModel(response) {
      const model: WarTextAreaBinding<TResponse> = { data: response };
      const raw = getNestedPath(response, valueSegments);
      model.value =
        raw == null
          ? ''
          : typeof raw === 'string'
            ? raw
            : typeof raw === 'number' || typeof raw === 'boolean'
              ? String(raw)
              : '';
      applyResponseTexts<TResponse>(labelSegments, response, model, errorSegments, hintSegments);
      return model;
    },
    fromModel(model, previous) {
      let next = previous;
      if (model.value !== undefined) {
        next = getWriteNestedPath(next, valueSegments, model.value);
      }
      if (labelSegments?.length && model.label !== undefined) {
        next = getWriteNestedPath(next, labelSegments, model.label);
      }
      if (errorSegments?.length && model.error !== undefined) {
        next = getWriteNestedPath(next, errorSegments, model.error);
      }
      if (hintSegments?.length && model.hint !== undefined) {
        next = getWriteNestedPath(next, hintSegments, model.hint);
      }
      return next;
    },
  };
}

/** Copies the label, error and hint found in a response onto the binding model. */
function applyResponseTexts<TResponse extends object>(labelSegments: string[] | undefined, response: TResponse, model: WarTextAreaBinding<TResponse>, errorSegments: string[] | undefined, hintSegments: string[] | undefined) {
  if (labelSegments?.length) {
    const v = getNestedPath(response, labelSegments);
    if (typeof v === 'string') model.label = v;
  }
  if (errorSegments?.length) {
    const v = getNestedPath(response, errorSegments);
    if (typeof v === 'string') model.error = v;
  }
  if (hintSegments?.length) {
    const v = getNestedPath(response, hintSegments);
    if (typeof v === 'string') model.hint = v;
  }
}

/** Creates a custom two-way adapter from `read` and `write` functions. */
export function createTextAreaDataAdapter<TData, TMeta = unknown>(
  read: (data: TData) => WarTextAreaBinding<TMeta> | undefined,
  write: (data: TData, model: WarTextAreaBinding<TMeta>) => TData,
): WarTextAreaAdapter<TData, TMeta> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

export { createTextAreaApiResponseAdapter as textAreaApiResponseAdapter };

export { createTextAreaDataAdapter as textAreaDataAdapter };
