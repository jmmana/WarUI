import { type FieldsHost, features } from './features.js';
import type { WarColorPickerFormatOptions } from './formats.js';
import type { WarColorPickerColor } from './color.js';
import type { WarColorPickerEntryReason } from './fields-entry.js';
import { tolerantParse } from './fields-parse.js';
import { discardLive, noteGamut } from './war-color-picker-fields-live.js';
import { draftsOf, problemsOf, rec, opt } from './war-color-picker-fields-internals.js';

/** Discards every unsaved edit and message of one picker. */
export function revertFields(host: FieldsHost): void {
  discardLive(host);
  draftsOf(host).clear();
  problemsOf(host).clear();
  host.requestUpdate();
}


export const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

const formatOptions = (host: FieldsHost) =>
  rec(host).formatOptions as WarColorPickerFormatOptions | undefined;

export function hexText(host: FieldsHost): string {
  const fo = formatOptions(host);
  const shorthand = rec(host).hexShorthandOutput as boolean | undefined;
  if (!features.format || !fo) return host.formatAs('hex');
  return features.format.format(host.color, 'hex', {
    ...fo,
    hexPrefix:
      opt<boolean | undefined>(host, 'hexHashPrefix', undefined) ??
      fo.hexPrefix,
    hexLength:
      shorthand === undefined ? fo.hexLength : shorthand ? 'auto' : 'long',
    alphaOutput: rec(host).forceAlphaHex ? 'always' : fo.alphaOutput,
  });
}

const legacyParse = (host: FieldsHost, text: string) => {
  const color = host.parseAny(text);
  return color
    ? { color, meta: { format: 'hex' as const, clamped: [], missing: [] } }
    : undefined;
};

export interface WarColorPickerParserPlugin {
  id: string;
  parse(text: string): WarColorPickerColor | string | undefined;
}

export interface WarColorPickerFormatterPlugin {
  id: string;
  label: string;
  format(color: Required<WarColorPickerColor>): string;
}

export const registered = new WeakMap<
  FieldsHost,
  {
    parsers: WarColorPickerParserPlugin[];
    formatters: WarColorPickerFormatterPlugin[];
  }
>();

export const pluginsOf = (host: FieldsHost) => {
  let r = registered.get(host);
  if (!r) registered.set(host, (r = { parsers: [], formatters: [] }));
  return {
    parsers: [
      ...opt<WarColorPickerParserPlugin[]>(host, 'parsers', []),
      ...r.parsers,
    ],
    formatters: [
      ...opt<WarColorPickerFormatterPlugin[]>(host, 'formatters', []),
      ...r.formatters,
    ],
  };
};

/** Custom parsers run in registration order, before the built-in ones; broken ones are skipped. */
function runParsers(host: FieldsHost, text: string): Read | undefined {
  for (const plugin of pluginsOf(host).parsers) {
    try {
      const out = plugin.parse(text);
      const color = out === undefined ? undefined : host.parseAny(out);
      if (color) return { color, format: plugin.id };
    } catch {
      /* a failing plugin never blocks the others */
    }
  }
  return undefined;
}

export type Read =
  | { color: WarColorPickerColor; format: string; distance?: number }
  | { reason: WarColorPickerEntryReason };

/** Any supported format; the first colour found in longer text is used. */
export function readAny(host: FieldsHost, text: string): Read {
  if (
    rec(host).strictParsing === true &&
    /^\s*(rgb|hsl|hsv)a\(|^\s*(rgb|hsl|hsv)\([^)]*,/i.test(text)
  )
    return { reason: 'unsupported' };
  const plugged = runParsers(host, text);
  if (plugged) return plugged;
  const fo = formatOptions(host) ?? {};
  const mapOn = rec(host).mapOn;
  const mapping = (
    mapOn === 'output' || mapOn === 'never' ? 'clip' : rec(host).gamutMapping
  ) as WarColorPickerFormatOptions['gamutMap'] | undefined;
  const parse = (t: string) =>
    features.format?.parse(t, mapping ? { ...fo, gamutMap: mapping } : fo) ??
    legacyParse(host, t);
  const accept = opt<string[] | undefined>(host, 'acceptFormats', undefined);
  let r = tolerantParse(text, parse, accept);
  if (!r.color && r.reason === 'invalid-hex') {
    const first = FIRST_COLOR.exec(text.slice(0, 256));
    if (first) r = tolerantParse(first[0], parse, accept);
  }
  if (!r.color) return { reason: r.reason ?? 'invalid-hex' };
  const color = host.parseAny(r.color);
  return color
    ? { color, format: r.format!, distance: r.distance }
    : { reason: 'invalid-hex' };
}

const FIRST_COLOR =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hsv|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/i;

/** Parses typed text: strict hex digits, or any supported format when tolerantParsing is on. */
export function readText(host: FieldsHost, text: string): Read {
  const plugged = rec(host).tolerantParsing
    ? undefined
    : runParsers(host, text);
  if (plugged && 'color' in plugged) {
    host.event('parse', {
      input: text,
      format: plugged.format,
      color: plugged.color,
    });
    return plugged;
  }
  if (rec(host).tolerantParsing) {
    const r = readAny(host, text);
    if ('color' in r) {
      host.event('parse', { input: text, format: r.format, color: r.color });
      noteGamut(host, text, r);
    }
    return r;
  }
  const match = HEX.exec(text);
  const color = match ? host.parseAny(`#${match[1]}`) : undefined;
  return color ? { color, format: 'hex' } : { reason: 'invalid-hex' };
}
