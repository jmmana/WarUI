/** The context the lazy code gets; built here to stay out of the first load. */
import { getText, resolveGridLocale } from './grid-language.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The protected members of the element that the context reads. */
interface Element {
  getLocale(): string;
  readonly direction: 'ltr' | 'rtl';
  readonly isFormDisabled: boolean;
  emit: GridContext['emit'];
}

/** What the lazy code needs from `host`. */
export function createContext(
  host: WarPropertyGrid,
  internals: ElementInternals | undefined,
): GridContext {
  const element = host as unknown as Element;
  const locale = resolveGridLocale(host, element.getLocale());
  return {
    host,
    locale,
    text: (key, values) => getText(host, key, locale, values),
    isRtl: () => element.direction === 'rtl',
    isDisabled: host.disabled || element.isFormDisabled,
    emit: (name, detail, options) => element.emit(name, detail, options),
    setInvalid: (message) =>
      setInternalsValidity(
        internals,
        message ? { customError: true } : {},
        message,
      ),
  };
}
