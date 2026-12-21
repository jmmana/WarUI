import type { WarPivotGridConditionalRule } from './pivot-rules-types.js';
import { ICON_SETS } from './pivot-rules-icons.js';

/** Validates a rule list; returns the problems per rule id. */
export function validateRules(
  rules: readonly WarPivotGridConditionalRule[],
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  rules.forEach((r, i) => {
    const errs: string[] = [];
    if (r.type === 'iconSet') {
      const last = r.bands[r.bands.length - 1];
      const catchAll =
        !!last &&
        (last.operator === 'isNotEmpty' ||
          last.operator === 'isEmpty' ||
          last.value === undefined);
      if (!r.bands.length) errs.push('an icon set needs at least one band');
      else if (!catchAll)
        errs.push(
          'the bands must cover the full range; end with a band without a value',
        );
      const set = ICON_SETS[r.iconSet ?? 'arrows'];
      for (const b of r.bands)
        if (!set?.[b.icon]) errs.push(`unknown icon "${b.icon}"`);
    }
    if (
      r.type === 'threshold' &&
      r.operator === 'between' &&
      r.value === undefined
    )
      errs.push('between needs value and value2');
    if (errs.length) out.set(r.id ?? `rule-${i}`, errs);
  });
  return out;
}
