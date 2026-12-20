/**
 * Bidirectional adapter converting between an external domain/API data shape
 * (`TModel`) and WarSlider's internal value (`TValue`).
 */
export interface WarSliderAdapter<
  TModel = unknown,
  TValue = number | string | Date,
> {
  readonly name?: string;
  fromModel(model: TModel): TValue | null | undefined;
  toModel(value: TValue, previousModel?: TModel): TModel;
  extractBounds?(
    model: TModel,
  ): { min?: number; max?: number; step?: number } | null;
  extractStops?(
    model: TModel,
  ): readonly (string | number | Record<string, unknown>)[] | null;
}


function toSliderScalar(raw: unknown): number | string | Date | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (raw instanceof Date) {
    return Number.isFinite(raw.getTime()) ? raw : null;
  }
  if (typeof raw === 'string') return raw;
  return null;
}


/** Creates a reusable adapter for flat record/row objects (e.g. `{ id, volume }`). */
export function createWarSliderFlatRowAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(
  valueKey: keyof T & string,
  boundsKeys?: {
    minKey?: keyof T & string;
    maxKey?: keyof T & string;
    stepKey?: keyof T & string;
  },
): WarSliderAdapter<T, number | string | Date> {
  return {
    name: `flat:${valueKey}`,
    fromModel(model) {
      if (!model || typeof model !== 'object') return null;
      return toSliderScalar(model[valueKey]);
    },
    toModel(value, previousModel) {
      const base =
        previousModel && typeof previousModel === 'object'
          ? { ...previousModel }
          : ({} as T);
      (base as Record<string, unknown>)[valueKey] = value;
      return base;
    },
    extractBounds(model) {
      if (!model || typeof model !== 'object' || !boundsKeys) return null;
      const out: { min?: number; max?: number; step?: number } = {};
      if (boundsKeys.minKey && typeof model[boundsKeys.minKey] === 'number') {
        out.min = model[boundsKeys.minKey] as number;
      }
      if (boundsKeys.maxKey && typeof model[boundsKeys.maxKey] === 'number') {
        out.max = model[boundsKeys.maxKey] as number;
      }
      if (boundsKeys.stepKey && typeof model[boundsKeys.stepKey] === 'number') {
        out.step = model[boundsKeys.stepKey] as number;
      }
      return Object.keys(out).length > 0 ? out : null;
    },
  };
}


function readNestedPath(obj: unknown, parts: readonly string[]): unknown {
  let curr: unknown = obj;
  for (const part of parts) {
    if (!curr || typeof curr !== 'object') return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}


function writeNestedPath<T extends Record<string, unknown>>(
  obj: T | undefined,
  parts: readonly string[],
  value: unknown,
): T {
  const root: Record<string, unknown> =
    obj && typeof obj === 'object' ? { ...obj } : {};
  let curr: Record<string, unknown> = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!key) continue;
    const next = curr[key];
    const cloned =
      next && typeof next === 'object' && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {};
    curr[key] = cloned;
    curr = cloned;
  }
  const leaf = parts[parts.length - 1];
  if (leaf) curr[leaf] = value;
  return root as T;
}


/** Creates a reusable adapter for nested object dot-paths (e.g. `'audio.output.gain'`). */
export function createWarSliderNestedAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(path: string): WarSliderAdapter<T, number | string | Date> {
  const parts = path
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    name: `nested:${path}`,
    fromModel(model) {
      if (!model || typeof model !== 'object' || parts.length === 0) return null;
      return toSliderScalar(readNestedPath(model, parts));
    },
    toModel(value, previousModel) {
      if (parts.length === 0) {
        return (previousModel ?? {}) as T;
      }
      return writeNestedPath(previousModel, parts, value);
    },
  };
}


export interface WarSliderApiAdapterOptions {
  dataPath?: string;
  valueKey?: string;
  minKey?: string;
  maxKey?: string;
  stepKey?: string;
  scaleFactor?: number;
  precision?: number;
}


/** Creates a reusable adapter for API payloads (supports nested `dataPath` and `scaleFactor`). */
export function createWarSliderApiAdapter<
  T extends Record<string, unknown> = Record<string, unknown>,
>(options: WarSliderApiAdapterOptions = {}): WarSliderAdapter<T, number> {
  const valueKey = options.valueKey ?? 'value';
  const dataParts = (options.dataPath ?? 'data')
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  const fullParts = [...dataParts, valueKey];
  const factor =
    typeof options.scaleFactor === 'number' &&
    Number.isFinite(options.scaleFactor) &&
    options.scaleFactor !== 0
      ? options.scaleFactor
      : 1;
  const roundVal = (n: number): number =>
    typeof options.precision === 'number' && options.precision >= 0
      ? Number(n.toFixed(options.precision))
      : n;

  return {
    name: `api:${fullParts.join('.')}`,
    fromModel(model) {
      if (!model || typeof model !== 'object') return null;
      const raw = readApiNumber<T>(model, fullParts, valueKey);
      if (!Number.isFinite(raw)) return null;
      return roundVal(raw * factor);
    },
    toModel(value, previousModel) {
      const numeric = typeof value === 'number' ? value : Number(value);
      const converted = Number.isFinite(numeric)
        ? roundVal(numeric / factor)
        : 0;
      return writeNestedPath(previousModel, fullParts, converted);
    },
    extractBounds(model) {
      if (!model || typeof model !== 'object') return null;
      const container =
        (dataParts.length > 0
          ? (readNestedPath(model, dataParts) as Record<string, unknown> | undefined)
          : model) ?? model;
      if (!container || typeof container !== 'object') return null;
      const out: { min?: number; max?: number; step?: number; } = readApiBounds(options, container, roundVal, factor);
      return Object.keys(out).length > 0 ? out : null;
    },
  };
}


function readApiNumber<T extends Record<string, unknown> = Record<string, unknown>>(model: T, fullParts: string[], valueKey: string) {
  const direct = readNestedPath(model, fullParts);
  const fallback = model[valueKey];
  const raw = typeof direct === 'number'
    ? direct
    : typeof fallback === 'number'
      ? fallback
      : Number.NaN;
  return raw;
}

/** Reads the min, max and step bounds from an API container. */
function readApiBounds(options: WarSliderApiAdapterOptions, container: Record<string, unknown>, roundVal: (n: number) => number, factor: number) {
  const out: { min?: number; max?: number; step?: number; } = {};
  if (options.minKey && typeof container[options.minKey] === 'number') {
    out.min = roundVal((container[options.minKey] as number) * factor);
  }
  if (options.maxKey && typeof container[options.maxKey] === 'number') {
    out.max = roundVal((container[options.maxKey] as number) * factor);
  }
  if (options.stepKey && typeof container[options.stepKey] === 'number') {
    out.step = roundVal((container[options.stepKey] as number) * factor);
  }
  return out;
}

/** Creates a lossy-safe numeric scale adapter (e.g. `0..1` backend ratio <-> `0..100` UI). */
export function createWarSliderScaleAdapter(options: {
  scale: number;
  offset?: number;
  precision?: number;
  min?: number;
  max?: number;
}): WarSliderAdapter<number, number> {
  const scale =
    Number.isFinite(options.scale) && options.scale !== 0 ? options.scale : 1;
  const offset = Number.isFinite(options.offset) ? (options.offset ?? 0) : 0;
  const clamp = (n: number): number => {
    let v = n;
    if (typeof options.min === 'number') v = Math.max(options.min, v);
    if (typeof options.max === 'number') v = Math.min(options.max, v);
    if (typeof options.precision === 'number' && options.precision >= 0) {
      v = Number(v.toFixed(options.precision));
    }
    return v;
  };
  return {
    name: `scale:${scale}`,
    fromModel(model) {
      if (typeof model !== 'number' || !Number.isFinite(model)) return null;
      return clamp((model - offset) * scale);
    },
    toModel(value) {
      const n = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(n)) return offset;
      const out = n / scale + offset;
      return typeof options.precision === 'number' && options.precision >= 0
        ? Number(out.toFixed(options.precision))
        : out;
    },
  };
}
