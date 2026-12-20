import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type I18nHost, getResolvedLocale, packs, DEFAULT_PACK, chainFor, reported, rawMessage, getMessageKeys, setLocale } from './i18n-messages.js';

/** First strong isolate / pop directional isolate wrap placeholder values in plain text. */
export const isolateText = (text: string, on = true): string =>
  on && /\p{L}/u.test(text) ? `\u2068${text}\u2069` : text;


/** Removes bidi embedding, override and isolate controls so data cannot leak direction. */
export const stripBidiControls = (text: string): string =>
  text.replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g, '');


/** Index of the brace closing the one opened at `open`. */
function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return i;
  }
  return -1;
}


/** Formats one plural / selectordinal block (the brace body) into text. */
function formatPlural(
  params: Record<string, unknown>,
  head: RegExpExecArray,
  body: string,
  context: { locale?: string; type: 'cardinal' | 'ordinal'; isolate: boolean },
): string {
  const { locale, type, isolate } = context;
  const { count, forms } = computeCountOfFormatMessageRest(params, head, body);
  const kind = head[2] === 'selectordinal' ? 'ordinal' : type;
  const category = new Intl.PluralRules(locale, { type: kind }).select(count);
  const chosen =
    forms.get(`=${count}`) ?? forms.get(category) ?? forms.get('other') ?? '';
  const number = new Intl.NumberFormat(locale).format(count);
  return formatMessage(
    chosen.replace(/#/g, number),
    params,
    locale,
    type,
    isolate,
  );
}

/**
 * Formats a message: {name} placeholders and
 * {n, plural, =0 {..} one {..} other {..}} / selectordinal, where # is the
 * count formatted for the locale. 'other' is mandatory; =N wins over categories.
 */
export function formatMessage(
  template: string,
  params: Record<string, unknown> = {},
  locale?: string,
  type: 'cardinal' | 'ordinal' = 'cardinal',
  isolate = false,
): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i]!;
    if (ch !== '{') {
      out += ch;
      i++;
      continue;
    }
    const end = closing(template, i);
    if (end < 0) return out + template.slice(i);
    const body = template.slice(i + 1, end);
    const head = /^\s*(\w+)\s*(?:,\s*(plural|selectordinal)\s*,\s*)?/.exec(
      body,
    );
    if (!head) {
      out += template.slice(i, end + 1);
    } else if (!head[2]) {
      out +=
        head[1]! in params
          ? isolateText(String(params[head[1]!]), isolate)
          : template.slice(i, end + 1);
    } else {
      out += formatPlural(params, head, body, { locale, type, isolate });
    }
    i = end + 1;
  }
  return out;
}


/** Replaces {name} placeholders and plural blocks. */
export const interpolate = formatMessage;


/** Computes count of format message rest for formatMessage. */
function computeCountOfFormatMessageRest(params: Record<string, unknown>, head: RegExpExecArray, body: string) {
  const count = Number(params[head[1]!]);
  const forms = new Map<string, string>();
  const rest = body.slice(head[0].length);
  const re = /\s*(=\d+|\w+)\s*\{/gy;
  let at = 0;
  for (; ;) {
    re.lastIndex = at;
    const m = re.exec(rest);
    if (!m) break;
    const open = m.index + m[0].length - 1;
    const close = closing(rest, open);
    if (close < 0) break;
    forms.set(m[1]!, rest.slice(open + 1, close));
    at = close + 1;
  }
  return { count, forms };
}

/** Looks up a message; with showMessageKeys the key itself is returned. */
export function getMessage(
  host: I18nHost,
  key: string,
  params?: Record<string, unknown>,
): string {
  if (host.a11y?.showMessageKeys) return key;
  const tag = getResolvedLocale(host);
  const own = packs.get(tag)?.messages;
  if (
    tag !== 'en-US' &&
    !(host.messages && key in host.messages) &&
    !(own && key in own) &&
    key in DEFAULT_PACK
  ) {
    const strategy = computeId(tag, key, host);
    if (strategy === 'key') return key;
    if (strategy === 'empty-with-warning') {
      console.warn(`WarDataView: missing message "${key}" for ${tag}.`);
      return '';
    }
  }
  const template = rawMessage(host, key);
  const pseudo = host.a11y?.pseudoLocale;
  if (
    pseudo &&
    pseudo !== 'off' &&
    dataViewFeatures.applyPseudo &&
    template !== undefined
  ) {
    const wrapped = Object.fromEntries(
      Object.entries(params ?? {}).map(([name, value]) => [
        name,
        typeof value === 'string' ? `\uE000${value}\uE001` : value,
      ]),
    );
    return dataViewFeatures.applyPseudo(
      host,
      formatMessage(
        template,
        wrapped,
        getResolvedLocale(host),
        host.a11y?.pluralRulesType,
        false,
      ),
    );
  }
  return applyGetMessageForGetMessage(template, key, params, host);
}


registerDataViewFeatures({
  getMessage: getMessage,
  getMessageKeys: getMessageKeys,
  setLocale: setLocale,
  getResolvedLocale: getResolvedLocale,
  formatMessage: formatMessage,
});

/** Applies get message for get message for getMessage. */
function applyGetMessageForGetMessage(template: string | undefined, key: string, params: Record<string, unknown> | undefined, host: I18nHost): string {
  return template === undefined
    ? key
    : formatMessage(
      template,
      params,
      getResolvedLocale(host),
      host.a11y?.pluralRulesType,
      host.a11y?.bidiIsolation !== false
    );
}

/** Computes id for getMessage. */
function computeId(tag: string, key: string, host: I18nHost) {
  const id = `${tag}|${key}`;
  const served = chainFor(host).find((m) => key in m) ? 'fallback' : 'en-US';
  if (!reported.has(id)) {
    reported.add(id);
    host.dispatchEvent(
      new CustomEvent('war-missing-message', {
        detail: { key, requested: host.locale ?? tag, locale: tag, served },
        bubbles: true,
        composed: true,
      })
    );
  }
  const strategy = host.a11y?.missingMessageStrategy ?? 'fallback';
  return strategy;
}
