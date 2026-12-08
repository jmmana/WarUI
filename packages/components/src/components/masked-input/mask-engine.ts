/**
 * Pattern engine of WarMaskedInput. Syntax: `9` digit, `a` letter, `*` letter or
 * digit, `[...]` optional part, `{n}` or `{n,m}` repeats the previous
 * placeholder, `<name>` a named block, `\x` a literal character.
 */

export interface WarMaskedInputClass {
  pattern: RegExp;
  transform?: (char: string) => string;
  /** Plain words used by `describeMask`. */
  label?: string;
}

export type WarMaskedInputDefinitions = Readonly<
  Record<string, RegExp | WarMaskedInputClass>
>;

/** A reusable part of a mask: a pattern, or a number kept inside a range. */
export type WarMaskedInputBlock =
  string | { range: readonly [number, number]; pad?: boolean; label?: string };

export type WarMaskedInputBlocks = Readonly<
  Record<string, WarMaskedInputBlock>
>;

export interface MaskGroup {
  id: number;
  min: number;
  max: number;
  width: number;
  pad: boolean;
  label: string;
}

export interface MaskSlot {
  literal?: string;
  token?: WarMaskedInputClass;
  optional?: number;
  range?: MaskGroup;
}

const digit = { pattern: /\p{Nd}/u, label: 'digit' };

export const baseClasses: Record<string, WarMaskedInputClass> = {
  '9': digit,
  a: { pattern: /\p{L}/u, label: 'letter' },
  '*': { pattern: /[\p{L}\p{Nd}]/u, label: 'letter or digit' },
};

export interface MaskOptions {
  definitions?: WarMaskedInputDefinitions;
  blocks?: WarMaskedInputBlocks;
}

export function compileMask(
  mask: string,
  options: MaskOptions = {},
): MaskSlot[] {
  const classes: Record<string, WarMaskedInputClass> = { ...baseClasses };
  for (const [key, value] of Object.entries(options.definitions ?? {}))
    classes[key] = value instanceof RegExp ? { pattern: value } : value;
  const slots: MaskSlot[] = [];
  let segment = 0;
  let group = 0;
  const walk = (text: string, optional: number | undefined, depth: number) => {
    let open = optional;
    for (let i = 0; i < text.length; i++) {
      const char = text[i] as string;
      const end =
        char === '<' || char === '{'
          ? text.indexOf(char === '<' ? '>' : '}', i)
          : -1;
      if (char === '<' && end > i) {
        const name = text.slice(i + 1, end);
        const block = options.blocks?.[name];
        if (typeof block === 'string' && depth < 8) {
          walk(block, open, depth + 1);
          i = end;
          continue;
        }
        if (block && typeof block !== 'string') {
          const [min, max] = block.range;
          const range = {
            id: ++group,
            min,
            max,
            width: String(max).length,
            pad: block.pad ?? true,
            label: block.label ?? name,
          };
          for (let n = 0; n < range.width; n++)
            slots.push({ token: digit, optional: open, range });
          i = end;
          continue;
        }
      }
      const repeat =
        char === '{' && end > i
          ? /^(\d+)(?:,(\d+))?$/.exec(text.slice(i + 1, end))
          : null;
      const previous = slots.at(-1);
      if (repeat && previous?.token) {
        const min = Number(repeat[1]);
        const max = Math.min(Number(repeat[2] ?? min), 256);
        slots.pop();
        for (let n = 0; n < max; n++)
          slots.push({
            ...previous,
            optional: n < min ? open : ++segment,
          });
        i = end;
      } else if (char === '[') open = ++segment;
      else if (char === ']') open = optional;
      else if (char === '\\' && i + 1 < text.length)
        slots.push({ literal: text[++i], optional: open });
      else if (Object.hasOwn(classes, char))
        slots.push({ token: classes[char], optional: open });
      else slots.push({ literal: char, optional: open });
    }
  };
  walk(mask, undefined, 0);
  return slots;
}

export interface MaskState {
  /** Text shown in the input. */
  display: string;
  /** Only the characters typed into placeholders. */
  raw: string;
  complete: boolean;
  /** Characters no placeholder accepted. */
  rejected: string;
  /** Position in `display` after the first `caretRaw` accepted characters. */
  caret: number;
}

export interface ApplyOptions {
  /** Number of accepted characters before the caret. */
  caretRaw?: number;
  /** Character that keeps a placeholder empty, for overwrite editing. */
  blank?: string;
}

export function applySlots(
  text: string,
  slots: readonly MaskSlot[],
  options: ApplyOptions = {},
): MaskState {
  let next = 0;
  let display = '';
  let raw = '';
  let rejected = '';
  let caret = options.caretRaw === 0 ? 0 : -1;
  let accepted = 0;
  let blanks = 0;
  let seen = 0;
  const group: Record<number, string> = {};
  const take = (target: number, literals: string, char: string) => {
    display += literals + char;
    raw += char;
    accepted++;
    seen = 0;
    next = target + 1;
    if (options.caretRaw === accepted) caret = display.length;
  };
  const gap = () => {
    let target = next;
    let literals = '';
    while (slots[target] && slots[target]!.literal !== undefined)
      literals += slots[target++]!.literal;
    return { target, literals };
  };
  for (const input of text) {
    let { target, literals } = gap();
    let slot = slots[target];
    let skipped = false;
    // An optional part that does not accept the character is skipped.
    while (
      slot?.optional &&
      slot.token &&
      !slot.token.pattern.test(slot.token.transform?.(input) ?? input)
    ) {
      skipped = true;
      const skip = slot.optional;
      let after = target;
      while (slots[after]?.optional === skip) after++;
      literals = '';
      while (slots[after] && slots[after]!.literal !== undefined)
        literals += slots[after++]!.literal;
      target = after;
      slot = slots[target];
    }
    if (!slot?.token) {
      if (literals && input === literals[seen]) seen++;
      else rejected += input;
      continue;
    }
    if (literals && input === literals[seen]) {
      // A separator typed after a single digit pads the range group before it.
      seen++;
      // A typed separator ends the optional parts it jumped over.
      if (skipped && seen === literals.length) {
        display += literals;
        next = target;
        seen = 0;
      }
      continue;
    }
    const range = slots[next - 1]?.range;
    if (input === options.blank) {
      display += literals + input;
      next = target + 1;
      blanks++;
      continue;
    }
    // "1:" in an hour block means 01.
    if (
      range &&
      slots[next]?.range === range &&
      group[range.id] &&
      range.pad &&
      slots[next + range.width - group[range.id]!.length]?.literal === input
    ) {
      const typed = group[range.id]!;
      const padded = typed.padStart(range.width, '0');
      display = display.slice(0, -typed.length) + padded;
      raw = raw.slice(0, -typed.length) + padded;
      next += range.width - typed.length;
      group[range.id] = padded;
      seen = 1;
      continue;
    }
    const char = slot.token.transform?.(input) ?? input;
    if (!slot.token.pattern.test(char)) {
      rejected += input;
      continue;
    }
    const limits = slot.range;
    if (limits) {
      const typed = (group[limits.id] ?? '') + char;
      const room = limits.width - typed.length;
      const low = Number(typed) * 10 ** room;
      if (low > limits.max) {
        // Too large to start a number: pad it when it fits on its own.
        const alone = Number(typed);
        if (typed.length === 1 && limits.pad && alone <= limits.max) {
          const padded = typed.padStart(limits.width, '0');
          take(target + limits.width - 1, literals, padded);
          group[limits.id] = padded;
        } else rejected += input;
        continue;
      }
      if (!room && Number(typed) < limits.min) {
        rejected += input;
        continue;
      }
      group[limits.id] = typed;
    }
    take(target, literals, char);
  }
  const complete =
    !blanks && !slots.slice(next).some((slot) => slot.token && !slot.optional);
  return {
    display,
    raw,
    complete,
    rejected,
    caret: caret < 0 ? display.length : caret,
  };
}

/** The part of the pattern not typed yet, for example `__/__`. */
export function remainingPattern(
  display: string,
  slots: readonly MaskSlot[],
  fill = '_',
): string {
  return slots
    .filter((slot) => !slot.optional)
    .map((slot) => slot.literal ?? fill)
    .join('')
    .slice(Array.from(display).length);
}

/** Plain-words explanation of a mask and an example that fits it. */
export function explainMask(slots: readonly MaskSlot[]): {
  text: string;
  example: string;
} {
  const parts: string[] = [];
  let example = '';
  let letters = 0;
  let digits = 0;
  for (let i = 0; i < slots.length;) {
    const slot = slots[i]!;
    let run = 1;
    while (
      slots[i + run] &&
      slots[i + run]!.token === slot.token &&
      slots[i + run]!.literal === slot.literal &&
      slots[i + run]!.range === slot.range &&
      Boolean(slots[i + run]!.optional) === Boolean(slot.optional)
    )
      run++;
    const note = slot.optional ? ' (optional)' : '';
    if (slot.range) {
      parts.push(
        `${slot.range.label} from ${slot.range.min} to ${slot.range.max}${note}`,
      );
      example += String(slot.range.min || 1).padStart(slot.range.width, '0');
    } else if (slot.token) {
      const label = slot.token.label ?? 'allowed character';
      parts.push(`${run} ${label}${run > 1 ? 's' : ''}${note}`);
      for (let n = 0; n < run; n++)
        example +=
          [
            '1234567890'[digits++ % 10]!,
            'ABCDEF'[letters++ % 6]!,
            'x',
            '#',
          ].find((candidate) => slot.token!.pattern.test(candidate)) ?? '?';
    } else {
      const literal = (slot.literal ?? '').repeat(run);
      parts.push(`"${literal}"${note}`);
      example += literal;
    }
    i += run;
  }
  return { text: parts.join(', then '), example };
}

/** The pattern whose placeholders accept the most of the typed text. */
export function bestMask(
  text: string,
  masks: readonly string[],
  options: MaskOptions = {},
): string {
  let best = masks[0] ?? '';
  let bestScore = -Infinity;
  for (const mask of masks) {
    const result = applySlots(text, compileMask(mask, options));
    const lost = result.rejected.replace(/[^\p{L}\p{Nd}]/gu, '').length;
    const score = -lost * 1000 - compileMask(mask, options).length;
    if (score > bestScore) {
      best = mask;
      bestScore = score;
    }
  }
  return best;
}

/** Removes control, zero-width and bidirectional override characters and markup. */
export function sanitizeText(text: string): string {
  return text.replace(/<[^<>]*>/g, '').replace(
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g,
    '',
  );
}

export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '');
}
