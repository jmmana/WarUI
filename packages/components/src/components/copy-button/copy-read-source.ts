import type { CopyButtonHost } from './copy-button-host.js';
import type {
  WarCopyFormat,
  Later,
  Finished,
  WarCopySource,
  Target,
  WarCopyContext,
} from './copy-button-types.js';
import {
  CopyFailure,
  resolveSanitizedHtml,
  isThenable,
  getSerializeRows,
  isPasswordField,
  getTableRows,
  getPasswordFields,
  getToText,
} from './copy-button-constants.js';
import { summarizeLargeText, summarizeLargeData } from './copy-reliability.js';
import { sortCopyItemsByLocale } from './copy-i18n.js';
import { getUrl, getSelection, getCleanCode } from './copy-read-page-source.js';
import { getCharLimit } from './copy-plan.js';

/** Executes finish for WarCopyButton. */
export function getFinish(
  host: CopyButtonHost,
  raw: string,
  fmt: WarCopyFormat = host.format,
  alreadySummarized = false,
): Later<Finished> {
  let text = raw;
  let htmlOut: string | undefined;
  if (fmt === 'html') {
    ({ text, htmlOut } = getSanitizeFinishHtml(host, raw));
  } else if (fmt === 'text') {
    text = getCleanCode(host, text);
  }
  if (
    !alreadySummarized &&
    host.maxPoints > 0 &&
    (host.sampling !== 'none' || host.windowing)
  ) {
    text = getSummarizeFinishText(host, text);
  }
  const done = (result: unknown): Finished => {
    if (typeof result !== 'string') throw new CopyFailure('transform');
    const size = Math.max(result.length, htmlOut?.length ?? 0);
    if (!size && !host.allowEmpty) throw new CopyFailure('empty');
    if (size > getCharLimit(host)) throw new CopyFailure('too-large');
    return { text: result, html: htmlOut };
  };
  if (!host.transform) return done(text);
  let out: Later<string>;
  try {
    out = host.transform(text);
  } catch (error) {
    throw new CopyFailure('transform', error);
  }
  if (!isThenable(out)) return done(out);
  return Promise.resolve(out).then(done, (error: unknown) => {
    throw error instanceof CopyFailure
      ? error
      : new CopyFailure('transform', error);
  });
}
/** Sanitizes or parses the html source and returns the html and its plain text. */
function getSanitizeFinishHtml(host: CopyButtonHost, raw: string): { text: string; htmlOut: string | undefined } {
  let text = raw;
  let htmlOut: string | undefined;
  const view = host.ownerDocument.defaultView;
  if (!view) throw new CopyFailure('unsupported');
  if (host.noSanitize) {
    htmlOut = raw;
    text =
      new view.DOMParser().parseFromString(raw, 'text/html').body
        .textContent ?? '';
  } else {
    ({ html: htmlOut, text } = resolveSanitizedHtml(view, raw, {
      remoteImages: host.remoteImages,
      base: host.ownerDocument.baseURI,
    }));
  }
  return { text, htmlOut };
}

/** Reduces large text to the configured points and records the summary. */
function getSummarizeFinishText(host: CopyButtonHost, text: string): string {
  const reduced = summarizeLargeText(text, {
    maxPoints: host.maxPoints,
    sampling: host.sampling,
    windowing: host.windowing,
    windowStart: host.windowStart,
  });
  host.lastDataSummary = reduced.summary;
  host.summaryNotice = reduced.summary.summaryText;
  return reduced.text;
}

/** Executes read for WarCopyButton. */
export function getValue(host: CopyButtonHost): {
  raw: Later<string>;
  source: WarCopySource;
} {
  const rich = host.format === 'html';
  const tabular = host.format === 'tsv' || host.format === 'csv';
  if (host.copySelection)
    return { raw: getSelection(host), source: 'selection' };
  if (host.getValue)
    return { raw: getFunction(host, host.getValue), source: 'function' };
  if (host.currentUrl || host.url)
    return { raw: getUrl(host), source: 'url' };
  if (host.values) return { raw: getValues(host), source: 'values' };
  if (host.for) {
    const element = host.resolve(host.for);
    return { raw: getElement(host, element, rich, tabular), source: 'for' };
  }
  if (tabular && host.rows)
    return { raw: getSerialize(host, host.rows), source: 'rows' };
  if (rich && host.html) return { raw: host.html, source: 'html' };
  if (
    host.currency ||
    host.unit ||
    host.numberFormat ||
    (host.numericValue !== undefined && !host.value) ||
    (host.date && !host.value)
  ) {
    return { raw: host.formattedValue, source: 'value' };
  }
  return { raw: host.value, source: 'value' };
}
/** Executes serialize for WarCopyButton. */
export function getSerialize(
  host: CopyButtonHost,
  rows: readonly unknown[][],
): string {
  return getSerializeRows(
    rows,
    host.delimiter || (host.format === 'csv' ? ',' : '\t'),
    host.format === 'tsv',
    !host.noFormulaGuard,
  );
}
/** Executes resolve for WarCopyButton. */
export function resolve(host: CopyButtonHost, source: Target): Element {
  let element: Element | null | undefined;
  if (typeof source === 'string') {
    const root = host.getRootNode() as Document | ShadowRoot;
    try {
      element = root.querySelector(source);
    } catch (error) {
      throw new CopyFailure('invalid', error);
    }
  } else {
    element = source;
  }
  if (!element) throw new CopyFailure('missing-target');
  return element;
}
/** Executes readElement for WarCopyButton. */
export function getElement(
  host: CopyButtonHost,
  element: Element,
  rich: boolean,
  tabular: boolean,
): string {
  if (!host.allowPassword && isPasswordField(element))
    throw new CopyFailure('blocked');
  if (tabular && !/^(attribute|property):/.test(host.from))
    return getSerialize(host, getTableRows(element));
  const [kind, name = ''] = (
    rich && host.from === 'auto' ? 'html' : host.from
  ).split(/:(.*)/s);
  let result: unknown;
  if (kind === 'html') {
    let source = element;
    if (!host.allowPassword && getPasswordFields(element).length) {
      source = element.cloneNode(true) as Element;
      getPasswordFields(source).forEach((node) => node.remove());
    }
    result = source.innerHTML;
  } else if (kind === 'text') result = element.textContent;
  else if (kind === 'value') result = (element as HTMLInputElement).value;
  else if (kind === 'attribute') result = element.getAttribute(name);
  else if (kind === 'property')
    result = (element as unknown as Record<string, unknown>)[name];
  else
    result =
      'value' in element && typeof element.value === 'string'
        ? element.value
        : element.textContent;
  return getToText(result);
}
/** Executes readFunction for WarCopyButton. */
export function getFunction(
  host: CopyButtonHost,
  getValue: (context: WarCopyContext) => Later<string>,
): Promise<string> {
  host.controller?.abort();
  const controller = new AbortController();
  host.controller = controller;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let task: Promise<string>;
  try {
    task = Promise.resolve(getValue({ signal: controller.signal }));
  } catch (error) {
    task = Promise.reject(
      error instanceof Error ? error : new Error(String(error)),
    );
  }
  const guarded =
    host.timeout > 0
      ? Promise.race([
          task,
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              controller.abort();
              reject(new CopyFailure('timeout'));
            }, host.timeout);
          }),
        ])
      : task;
  return guarded
    .then((value) => {
      if (typeof value !== 'string') throw new CopyFailure('invalid');
      return value;
    })
    .catch((error: unknown) => {
      throw error instanceof CopyFailure
        ? error
        : new CopyFailure('source', error);
    })
    .finally(() => clearTimeout(timer));
}
/** Executes readValues for WarCopyButton. */
export function getValues(host: CopyButtonHost): string {
  let items = [...(host.values ?? [])]
    .filter((item) => item !== null && item !== undefined)
    .map(getToText);
  if (host.unique) items = [...new Set(items)];
  if (host.sortValues) {
    items = sortCopyItemsByLocale(
      items,
      (item) => item,
      host.effectiveLocale,
      host.collator,
    );
  }
  if (host.maxPoints > 0 && (host.sampling !== 'none' || host.windowing)) {
    const reduced = summarizeLargeData(items, {
      maxPoints: host.maxPoints,
      sampling: host.sampling,
      windowing: host.windowing,
      windowStart: host.windowStart,
    });
    items = reduced.items;
    host.lastDataSummary = reduced.summary;
    host.summaryNotice = reduced.summary.summaryText;
  }
  return items.join(host.separator);
}
