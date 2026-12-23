import type { WarButton } from '../../components/button/war-button.js';
import { emitDevWarning } from './emit-dev-warning.js';

/** Warns when a modifier (`dashed`, `cta`) is set on the variant it cannot style. */
export function emitModifierVariantWarning(
  host: WarButton,
  changed: Map<PropertyKey, unknown>,
  prop: 'dashed' | 'cta',
  bad: string,
  hint: string,
): void {
  if (
    (changed.has(prop) || changed.has('variant') || changed.has('appearance')) &&
    host[prop] &&
    host.resolvedVariant === bad
  )
    emitDevWarning(host, {
      code: `${prop}-with-${bad}`,
      prop,
      value: bad,
      suggestion: hint.split('"')[0] ?? '',
      message: `${prop} cannot be combined with variant="${bad}" and will be ignored; use variant="${hint}".`,
    });
}
