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

export const digit = { pattern: /\p{Nd}/u, label: 'digit' };

export const baseClasses: Record<string, WarMaskedInputClass> = {
  '9': digit,
  a: { pattern: /\p{L}/u, label: 'letter' },
  '*': { pattern: /[\p{L}\p{Nd}]/u, label: 'letter or digit' },
};

export interface MaskOptions {
  definitions?: WarMaskedInputDefinitions;
  blocks?: WarMaskedInputBlocks;
}

/** Appends digit slots for a numeric range block definition. */
function appendRangeSlots(slots: MaskSlot[], name: string, block: Exclude<WarMaskedInputBlock, string>, groupId: number, open: number | undefined): void {
  const [min, max] = block.range;
  const range = { id: groupId, min, max, width: String(max).length, pad: block.pad ?? true, label: block.label ?? name };
  for (let n = 0; n < range.width; n++) slots.push({ token: digit, optional: open, range });
}

/** Expands a `{min,max}` repeat quantifier on the preceding token slot. */
function applyRepeatQuantifier(slots: MaskSlot[], repeat: RegExpExecArray, previous: MaskSlot, open: number | undefined, nextSegment: () => number): void {
  const min = Number(repeat[1]);
  const max = Math.min(Number(repeat[2] ?? min), 256);
  slots.pop();
  for (let n = 0; n < max; n++) slots.push({ ...previous, optional: n < min ? open : nextSegment() });
}

/** Executes compileMask. */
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
          appendRangeSlots(slots, name, block, ++group, open);
          i = end;
          continue;
        }
      }
      const repeat = char === '{' && end > i ? /^(\d+)(?:,(\d+))?$/.exec(text.slice(i + 1, end)) : null;
      const previous = slots.at(-1);
      if (repeat && previous?.token) {
        applyRepeatQuantifier(slots, repeat, previous, open, () => ++segment);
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
