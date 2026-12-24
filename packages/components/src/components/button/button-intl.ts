

export { getButtonNumberFormat } from '../../functions/intl/get-button-number-format.js';
export { getCanonicalLocale } from '../../functions/intl/get-canonical-locale.js';
export { getLocaleDirection } from '../../functions/intl/get-locale-direction.js';
export { getFirstStrongDirection } from '../../functions/intl/get-first-strong-direction.js';
export const formats = new Map<string, Intl.NumberFormat>();

export const RTL_SCRIPTS = new Set(['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo', 'Adlm']);

// Names published in 2.0.0.
export { getButtonNumberFormat as buttonNumberFormat } from '../../functions/intl/get-button-number-format.js';
export { getCanonicalLocale as canonicalLocale } from '../../functions/intl/get-canonical-locale.js';
export { getLocaleDirection as localeDirection } from '../../functions/intl/get-locale-direction.js';
export { getFirstStrongDirection as firstStrongDirection } from '../../functions/intl/get-first-strong-direction.js';
