import { westernDigits } from '../text-box/text-box-extras.js';
import { filterCharacters, transformCase } from '../text-box/text-box-logic.js';
import { applySlots, bestMask, compileMask, remainingPattern, sanitizeText, stripAccents, type MaskSlot, type MaskState } from './mask-engine.js';
import { cardBrand, phoneCountry, presets, type WarMaskedInputPreset, type WarMaskedInputPresetContext } from './mask-presets.js';
import { separatorsOnly } from './masked-input-constants.js';
import type { MaskedInputHost } from './masked-input-host.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Executes segments for WarMaskedInput. */
export function segments(host: MaskedInputHost): { position: number; setSize: number; name: string; value: string; state: 'filled' | 'current' | 'empty'; }[] {
  const chars = Array.from(host.value);
  const editable = host.slotsFor()
    .map((slot, at) => ({ slot, at }))
    .filter(({ slot }) => slot.token);
  const current = editable.find(({ at }) => at >= chars.length)?.at;
  return editable.map(({ slot, at }, index) => ({
    position: index + 1,
    setSize: editable.length,
    name: slot.token!.label ?? 'character',
    value: chars[at] ?? '',
    state:
      at < chars.length ? 'filled' : at === current ? 'current' : 'empty',
  }));
}

/** Executes pseudo for WarMaskedInput. */
export function pseudo(host: MaskedInputHost, text: string): string {
  if (!host.pseudoLocale) return text;
  const accented = text.replace(/[aeiou]/g, (c) =>
    ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[c]!.repeat(2),
  );
  return `[${accented}]`;
}

/** Executes formattedDate for WarMaskedInput. */
export function formattedDate(host: MaskedInputHost): string {
  const typed: unknown = host.typedValue;
  if (!(typed instanceof Date) || Number.isNaN(typed.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(host.i18n.locale, {
      dateStyle: 'full',
      calendar: host.calendar || undefined,
      timeZone: host.timeZone || undefined,
    }).format(typed);
  } catch {
    return '';
  }
}

/** Computes spec for WarMaskedInput. */
export function spec(host: MaskedInputHost): WarMaskedInputPreset | undefined {
  return presets[host.preset];
}

/** Computes context for WarMaskedInput. */
export function context(host: MaskedInputHost): WarMaskedInputPresetContext {
  const own = host.value ?? '';
  return {
    locale: host.i18n.locale,
    country: (host.preset === 'phone' && phoneCountry(own)) || host.country,
    brand: cardBrand(own.replace(/\D/g, '')),
    idType: host.idType,
    decimals: host.decimals,
    currency: host.currency,
    unit: host.unit,
    groups: host.groups,
    min: host.min,
    max: host.max,
    now: new Date(host.now),
  };
}

/** Executes guard for WarMaskedInput. */
export function guard<T>(host: MaskedInputHost, run: () => T, fallback: T): T {
  try {
    return run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (host.failure !== message) {
      host.failure = message;
      queueMicrotask(() => host.emit('error', { message }));
    }
    return fallback;
  }
}

/** Executes retry for WarMaskedInput. */
export function retry(host: MaskedInputHost): void {
  host.failure = '';
  host.write(host.value);
}

/** Executes maskFor for WarMaskedInput. */
export function maskFor(host: MaskedInputHost, text = host.value): string {
  const raw = text.replace(separatorsOnly, '');
  if (host.masks?.length)
    return host.guard(
      () =>
        host.dispatch?.(raw, host.masks!) ??
        bestMask(text, host.masks!, host.maskOptions),
      host.masks[0]!,
    );
  if (host.mask) return host.mask;
  const mask = host.spec?.mask;
  return typeof mask === 'function'
    ? host.guard(
        () => mask(raw, { ...host.context, brand: cardBrand(raw) }),
        '',
      )
    : (mask ?? '');
}

/** Computes maskOptions for WarMaskedInput. */
export function maskOptions(host: MaskedInputHost) {
  return {
    definitions: { ...host.spec?.definitions, ...host.maskDefinitions },
    blocks: { ...host.spec?.blocks, ...host.blocks },
  };
}

/** Executes slotsFor for WarMaskedInput. */
export function slotsFor(host: MaskedInputHost, text = host.value): MaskSlot[] {
  return compileMask(host.maskFor(text), host.maskOptions);
}

/** Executes run for WarMaskedInput. */
export function run(host: MaskedInputHost, text: string, caret = text.length): MaskState {
  const format = !host.mask && !host.masks && host.spec?.format;
  if (format)
    return host.guard(() => format(text, host.context, caret), {
      display: text,
      raw: text,
      complete: false,
      rejected: '',
      caret,
    });
  const mask = host.maskFor(text);
  if (!mask)
    return { display: text, raw: text, complete: true, rejected: '', caret };
  const slots = compileMask(mask, host.maskOptions);
  const blank = host.keepSlots ? host.placeholderChar : undefined;
  const caretRaw = applySlots(text.slice(0, caret), slots, { blank }).raw
    .length;
  return applySlots(text, slots, { caretRaw, blank });
}

/** Executes clean for WarMaskedInput. */
export function clean(host: MaskedInputHost, text: string): string {
  let next = host.noSanitize ? text : sanitizeText(text);
  if (host.normalizeAccents) next = stripAccents(next);
  if (host.allowedChars) next = filterCharacters(next, host.allowedChars);
  return transformCase(westernDigits(next), host.textCase);
}

/** Computes rewrites for WarMaskedInput. */
export function rewrites(host: MaskedInputHost): boolean {
  return Boolean(host.mask || host.masks || host.preset);
}

/** Computes maskHint for WarMaskedInput. */
export function maskHint(host: MaskedInputHost): string | undefined {
  if (host.ghost || host.layout) return undefined;
  const slots = host.slotsFor('');
  return slots.length
    ? remainingPattern('', slots, host.placeholderChar)
    : undefined;
}

/** Computes shownText for WarMaskedInput. */
export function shownText(host: MaskedInputHost): string {
  const keep = host.visibleChars;
  if (keep === undefined || host.matches?.(':focus-within'))
    return host.value;
  let left = host.value.replace(separatorsOnly, '').length - keep;
  return host.value.replace(/[\p{L}\p{Nd}]/gu, (char) =>
    left-- > 0 ? '•' : char,
  );
}

/** Executes shape for WarMaskedInput. */
export function shape(host: MaskedInputHost, input: HTMLInputElement): string {
  const typed = input.value;
  if (host.composing) return typed;
  const position = input.selectionStart ?? typed.length;
  const result = host.run(
    host.clean(typed),
    host.clean(typed.slice(0, position)).length,
  );
  if (result.rejected.replace(/\s/g, '')) {
    const literals = new Set(
      host.slotsFor(result.display).map((s) => s.literal),
    );
    const refused = Array.from(result.rejected).filter(
      (c) => !literals.has(c) && !/\s/.test(c),
    );
    if (refused.length) host.reject(refused.length);
  }
  if (result.display !== typed) {
    input.value = result.display;
    input.setSelectionRange(result.caret, result.caret);
  }
  return result.display;
}

/** Computes brand for WarMaskedInput. */
export function brand(host: MaskedInputHost): string {
  return host.context.brand;
}

/** Computes phoneRegion for WarMaskedInput. */
export function phoneRegion(host: MaskedInputHost): string {
  return host.context.country;
}

/** Executes serialise for WarMaskedInput. */
export function serialise(host: MaskedInputHost, typed: unknown): string {
  if (typed instanceof Date) return typed.toISOString();
  return typeof typed === 'string' || typeof typed === 'number'
    ? String(typed)
    : '';
}
