import type { MaskGroup } from './mask-engine-compile.js';
import { type MaskSlot, digit, type MaskOptions, compileMask } from './mask-engine-compile.js';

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

interface ApplyCursor {
  next: number;
  display: string;
  raw: string;
  rejected: string;
  caret: number;
  accepted: number;
  blanks: number;
  seen: number;
  group: Record<number, string>;
}

/** Appends one accepted character and advances the cursor state. */
function takeSlotChar(cur: ApplyCursor, target: number, literals: string, char: string, caretRaw: number | undefined): void {
  cur.display += literals + char;
  cur.raw += char;
  cur.accepted++;
  cur.seen = 0;
  cur.next = target + 1;
  if (caretRaw === cur.accepted) cur.caret = cur.display.length;
}

/** Advances past literal slots and skips optional slots that reject the input character. */
function resolveTargetSlot(slots: readonly MaskSlot[], start: number, input: string) {
  let target = start;
  let literals = '';
  while (slots[target] && slots[target]!.literal !== undefined) literals += slots[target++]!.literal;
  let slot = slots[target];
  let skipped = false;
  while (slot?.optional && slot.token && !slot.token.pattern.test(slot.token.transform?.(input) ?? input)) {
    skipped = true;
    const skip = slot.optional;
    let after = target;
    while (slots[after]?.optional === skip) after++;
    literals = '';
    while (slots[after] && slots[after]!.literal !== undefined) literals += slots[after++]!.literal;
    target = after;
    slot = slots[target];
  }
  return { target, literals, slot, skipped };
}

/** Validates and applies numeric range constraints, padding single-digit values when needed. */
function applyRangeSlot(cur: ApplyCursor, input: string, char: string, target: number, literals: string, limits: MaskGroup, caretRaw: number | undefined): boolean {
  const typed = (cur.group[limits.id] ?? '') + char;
  const room = limits.width - typed.length;
  const low = Number(typed) * 10 ** room;
  if (low > limits.max) {
    const alone = Number(typed);
    if (typed.length === 1 && limits.pad && alone <= limits.max) {
      const padded = typed.padStart(limits.width, '0');
      takeSlotChar(cur, target + limits.width - 1, literals, padded, caretRaw);
      cur.group[limits.id] = padded;
    } else cur.rejected += input;
    return true;
  }
  if (!room && Number(typed) < limits.min) {
    cur.rejected += input;
    return true;
  }
  cur.group[limits.id] = typed;
  return false;
}

/** Processes a single input character against the compiled mask slots. */
function processSlotInput(cur: ApplyCursor, input: string, slots: readonly MaskSlot[], options: ApplyOptions): void {
  const { target, literals, slot, skipped } = resolveTargetSlot(slots, cur.next, input);
  if (!slot?.token) {
    if (literals && input === literals[cur.seen]) cur.seen++;
    else cur.rejected += input;
    return;
  }
  if (literals && input === literals[cur.seen]) {
    cur.seen++;
    if (skipped && cur.seen === literals.length) {
      cur.display += literals;
      cur.next = target;
      cur.seen = 0;
    }
    return;
  }
  const range = slots[cur.next - 1]?.range;
  if (input === options.blank) {
    cur.display += literals + input;
    cur.next = target + 1;
    cur.blanks++;
    return;
  }
  if (range && slots[cur.next]?.range === range && cur.group[range.id] && range.pad && slots[cur.next + range.width - cur.group[range.id]!.length]?.literal === input) {
    const typed = cur.group[range.id]!;
    const padded = typed.padStart(range.width, '0');
    cur.display = cur.display.slice(0, -typed.length) + padded;
    cur.raw = cur.raw.slice(0, -typed.length) + padded;
    cur.next += range.width - typed.length;
    cur.group[range.id] = padded;
    cur.seen = 1;
    return;
  }
  const char = slot.token.transform?.(input) ?? input;
  if (!slot.token.pattern.test(char)) { cur.rejected += input; return; }
  if (slot.range && applyRangeSlot(cur, input, char, target, literals, slot.range, options.caretRaw)) return;
  takeSlotChar(cur, target, literals, char, options.caretRaw);
}

/** Applies input text to compiled mask slots and returns display, raw, completeness, and caret. */
export function applySlots(text: string, slots: readonly MaskSlot[], options: ApplyOptions = {}): MaskState {
  const cur: ApplyCursor = {
    next: 0, display: '', raw: '', rejected: '',
    caret: options.caretRaw === 0 ? 0 : -1,
    accepted: 0, blanks: 0, seen: 0, group: {},
  };
  for (const input of text) processSlotInput(cur, input, slots, options);
  const complete = !cur.blanks && !slots.slice(cur.next).some((slot) => slot.token && !slot.optional);
  return { display: cur.display, raw: cur.raw, complete, rejected: cur.rejected, caret: cur.caret < 0 ? cur.display.length : cur.caret };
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
    /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g,
    '',
  );
}

/** Executes stripAccents. */
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '');
}
