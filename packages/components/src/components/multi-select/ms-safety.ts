/** Security and robustness helpers for WarMultiSelect (pure). */

const INVISIBLE = new RegExp(
  '[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\u007f\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u2064\\ufeff]',
  'g',
);

export interface MultiSelectSanitizePolicy {
  tags: readonly string[];
  attributes: readonly string[];
  urlSchemes: readonly string[];
}

export const MULTI_SELECT_STRICT_POLICY: MultiSelectSanitizePolicy = {
  tags: ['b', 'i', 'em', 'strong', 'span', 'small'],
  attributes: ['class'],
  urlSchemes: [],
};

export const MULTI_SELECT_MODERATE_POLICY: MultiSelectSanitizePolicy = {
  tags: ['b', 'i', 'em', 'strong', 'span', 'small', 'a', 'img'],
  attributes: ['class', 'href', 'src', 'alt', 'title'],
  urlSchemes: ['https', 'http', 'mailto'],
};

const URL_ATTRS = new Set(['href', 'src']);

/** Allowlist sanitizer over a parsed template; scripts, handlers, styles and unsafe URLs never survive. */
export function multiSelectSanitizeHtml(
  html: string,
  policy: MultiSelectSanitizePolicy = MULTI_SELECT_STRICT_POLICY,
  doc: Document = document,
): string {
  const tpl = doc.createElement('template');
  tpl.innerHTML = html;
  const walk = (node: Node): void => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 8) {
        child.remove();
        continue;
      }
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      const tag = el.tagName.toLowerCase();
      if (!policy.tags.includes(tag)) {
        if (['script', 'style', 'iframe', 'object', 'embed'].includes(tag))
          el.remove();
        else {
          walk(el);
          el.replaceWith(...el.childNodes);
        }
        continue;
      }
      for (const attr of [...el.attributes]) {
        const name = attr.name.toLowerCase();
        let keep = policy.attributes.includes(name) && !name.startsWith('on');
        if (keep && URL_ATTRS.has(name)) {
          const m = /^\s*([a-z][a-z0-9+.-]*):/i.exec(
            attr.value.replace(INVISIBLE, '').replace(/\s/g, ''),
          );
          keep = m
            ? policy.urlSchemes.includes((m[1] ?? '').toLowerCase())
            : true;
        }
        if (!keep) el.removeAttribute(attr.name);
      }
      walk(el);
    }
  };
  walk(tpl.content);
  return tpl.innerHTML;
}

export interface MultiSelectDataWarning {
  code: string;
  message: string;
  index?: number;
}

/** Turns any input into a clean option array and lists what had to be repaired. */
export function multiSelectCleanOptions(raw: unknown): {
  options: unknown[];
  warnings: MultiSelectDataWarning[];
} {
  const warnings: MultiSelectDataWarning[] = [];
  if (raw === null || raw === undefined) {
    warnings.push({
      code: 'OPTIONS_MISSING',
      message: 'options is null or undefined',
    });
    return { options: [], warnings };
  }
  let list: unknown[];
  if (Array.isArray(raw)) list = [...(raw as unknown[])];
  else if (raw instanceof Set) list = [...(raw as Set<unknown>)];
  else if (typeof raw === 'object') {
    warnings.push({
      code: 'OPTIONS_MAP',
      message: 'options is an object map; keys became values',
    });
    list = Object.entries(raw as Record<string, unknown>).map(
      ([value, label]) => ({ value, label }),
    );
  } else {
    warnings.push({
      code: 'OPTIONS_TYPE',
      message: `options is a ${typeof raw}`,
    });
    return { options: [], warnings };
  }
  const options: unknown[] = [];
  list.forEach((o, index) => {
    if (o === null || o === undefined) {
      warnings.push({
        code: 'OPTION_EMPTY',
        message: 'empty entry skipped',
        index,
      });
      return;
    }
    options.push(o);
  });
  return { options, warnings };
}

/** Label text for an option; a missing label follows the fallback policy. */
export function multiSelectLabelOf(
  item: unknown,
  labelField: string,
  fallback: 'value' | 'placeholder' | 'skip',
  placeholder = '(no label)',
  valueField = 'value',
): string | undefined {
  const o = item as Record<string, unknown> | string | number | symbol;
  if (typeof o !== 'object' || o === null) return String(o);
  const label = o[labelField];
  if (typeof label === 'string' && label !== '') return label;
  if (typeof label === 'number') return String(label);
  if (fallback === 'skip') return undefined;
  if (fallback === 'placeholder') return placeholder;
  const v = o[valueField];
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
    return String(v);
  return JSON.stringify(v) ?? String(undefined);
}

const HOSTILE = new Set(['__proto__', 'constructor', 'prototype']);

/** Copies own enumerable keys without ever writing __proto__, constructor or prototype. */
export function multiSelectSafeAssign<T extends Record<string, unknown>>(
  target: T,
  source: unknown,
): { target: T; dropped: string[] } {
  const dropped: string[] = [];
  if (typeof source !== 'object' || source === null) return { target, dropped };
  for (const key of Object.keys(source)) {
    if (HOSTILE.has(key)) {
      dropped.push(key);
      continue;
    }
    Object.defineProperty(target, key, {
      value: (source as Record<string, unknown>)[key],
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
  return { target, dropped };
}

/** Cuts text to max characters; reports whether it was cut. */
export function multiSelectClamp(
  text: string,
  max: number,
): { text: string; cut: boolean } {
  if (max <= 0 || text.length <= max) return { text, cut: false };
  return { text: text.slice(0, max), cut: true };
}

/** Ignores a repeat of the same action key inside windowMs, so a double fire counts once. */
export class MultiSelectDedupe {
  private lastKey = '';
  private lastAt = Number.NEGATIVE_INFINITY;
  constructor(
    public windowMs = 50,
    private readonly now: () => number = () => Date.now(),
  ) {}
  accept(key: string): boolean {
    const t = this.now();
    if (key === this.lastKey && t - this.lastAt < this.windowMs) return false;
    this.lastKey = key;
    this.lastAt = t;
    return true;
  }
}

/** Rejects when the promise does not settle within ms. */
export function multiSelectWithTimeout<T>(
  p: Promise<T>,
  ms: number,
): Promise<T> {
  if (ms <= 0) return p;
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(t);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

/** Accepts only arrays, or { data: [] }; items failing the check are dropped with a warning. */
export function multiSelectValidateResponse(
  response: unknown,
  isItem: (item: unknown) => boolean = (i) => i !== null && i !== undefined,
): { items: unknown[]; warnings: MultiSelectDataWarning[] } {
  const warnings: MultiSelectDataWarning[] = [];
  const raw = Array.isArray(response)
    ? response
    : response &&
        typeof response === 'object' &&
        Array.isArray((response as { data?: unknown }).data)
      ? (response as { data: unknown[] }).data
      : undefined;
  if (!raw) {
    warnings.push({
      code: 'RESPONSE_SHAPE',
      message: 'response is not an array',
    });
    return { items: [], warnings };
  }
  const items: unknown[] = [];
  raw.forEach((it, index) => {
    if (isItem(it)) items.push(it);
    else
      warnings.push({
        code: 'RESPONSE_ITEM',
        message: 'invalid item dropped',
        index,
      });
  });
  return { items, warnings };
}

/** NFC-normalizes text and removes control and zero-width characters. */
export function multiSelectSanitizeText(text: string): string {
  return text.normalize('NFC').replace(INVISIBLE, '').trim();
}

/** Splits pasted text into clean tokens, stripping markup and capping the count. */
export function multiSelectParsePaste(
  text: string,
  delimiters: string,
  maxTokens: number,
): { tokens: string[]; truncated: boolean } {
  const plain = text.replace(/<[^>]*>/g, ' ');
  const escaped = delimiters.replace(/[\\\]^-]/g, '\\$&');
  const split = new RegExp(`[${escaped || ',;\\n'}\\n]+`);
  const all = plain
    .split(split)
    .map(multiSelectSanitizeText)
    .filter((t) => t !== '');
  const unique = [...new Set(all)];
  return maxTokens > 0 && unique.length > maxTokens
    ? { tokens: unique.slice(0, maxTokens), truncated: true }
    : { tokens: unique, truncated: false };
}

/** Runs a developer callback; a throw becomes a report and the fallback value. */
export function multiSelectSafeCall<A extends unknown[], R>(
  name: string,
  fn: ((...args: A) => R) | undefined,
  fallback: R,
  report: (name: string, error: unknown) => void,
  ...args: A
): R {
  if (!fn) return fallback;
  try {
    return fn(...args);
  } catch (error) {
    report(name, error);
    return fallback;
  }
}

export interface MultiSelectAuditFinding {
  code: string;
  severity: 'high' | 'medium' | 'low';
  message: string;
}

/** Risky settings in a configuration. */
export function multiSelectAuditConfig(c: {
  renderMode: 'text' | 'html';
  hasSanitizer: boolean;
  hasTrustedTypes: boolean;
  maxSearchLength: number;
  maxOptions: number;
  remote: boolean;
  requestTimeoutMs: number;
}): MultiSelectAuditFinding[] {
  const out: MultiSelectAuditFinding[] = [];
  if (c.renderMode === 'html' && !c.hasSanitizer)
    out.push({
      code: 'HTML_NO_SANITIZER',
      severity: 'high',
      message: 'html render mode needs a sanitizer',
    });
  if (c.renderMode === 'html' && !c.hasTrustedTypes)
    out.push({
      code: 'HTML_NO_TRUSTED_TYPES',
      severity: 'medium',
      message: 'no Trusted Types policy supplied',
    });
  if (c.maxSearchLength <= 0)
    out.push({
      code: 'NO_SEARCH_LIMIT',
      severity: 'low',
      message: 'search text has no length limit',
    });
  if (c.maxOptions <= 0)
    out.push({
      code: 'NO_OPTION_LIMIT',
      severity: 'low',
      message: 'option count has no limit',
    });
  if (c.remote && c.requestTimeoutMs <= 0)
    out.push({
      code: 'NO_TIMEOUT',
      severity: 'medium',
      message: 'remote requests never time out',
    });
  return out;
}

/** Own enumerable config keys of a plain object, safe to merge (arrays and primitives give nothing). */
export function multiSelectOwnConfig(
  config: unknown,
  _target?: unknown,
): Record<string, unknown> {
  if (typeof config !== 'object' || config === null || Array.isArray(config))
    return {};
  return Object.fromEntries(Object.entries(config as Record<string, unknown>));
}
