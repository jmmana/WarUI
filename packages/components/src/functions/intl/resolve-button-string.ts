import type { ResolveStringInput } from '../../components/button/button-strings.js';
import { BUTTON_STRINGS, stringsState } from '../../components/button/button-strings.js';
import { formatInterpolation } from './format-interpolation.js';
import { getPluralForm } from './get-plural-form.js';
import { getScopedProvider } from './get-scoped-provider.js';
import { formatPseudoLocale as pseudoLocalise } from './format-pseudo-locale.js';

/** Precedence: labels, own provider, scoped, global, English default. */
export function resolveButtonString(
  input: ResolveStringInput,
): string | undefined {
  const params = input.params ?? {};
  const count = typeof params.count === 'number' ? params.count : 1;
  if (stringsState.debugKeys) return input.key;
  const own = input.labels?.[input.key];
  if (own !== undefined) {
    return formatInterpolation(getPluralForm(own, count, input.locale), params);
  }
  const provider = input.provider ?? getScopedProvider(input.host) ?? stringsState.globalProvider;
  const locale = input.locale ?? provider?.locale;
  const provided = provider?.t(input.key, params, locale);
  let text = provided;
  if (text === undefined) {
    if (input.noDefault) return undefined;
    text = formatInterpolation(
      getPluralForm(BUTTON_STRINGS[input.key], count, locale),
      params,
    );
  }
  return stringsState.pseudo ? pseudoLocalise(text, stringsState.pseudo) : text;
}
