import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';

const english = {
  welcome: 'Welcome',
  firstDescription: 'Create your first item to get started.',
  noResults: 'No results',
  resultsDescription: 'Try a different search or clear the filters.',
  allDone: 'All done',
  completedDescription: 'There is nothing left to do.',
  error: 'Something went wrong',
  errorDescription: 'Try again or contact support.',
  access: 'Access needed',
  forbiddenDescription: 'Request access to continue.',
  offline: 'You are offline',
  offlineDescription: 'Check your connection and try again.',
  comingSoon: 'Coming soon',
  subscribeDescription: 'Subscribe for updates.',
  noItems: 'No items',
  loading: 'Loading…',
  create: 'Create item',
  clear: 'Clear filters',
  clearCount: 'Clear filters ({count})',
  retry: 'Retry',
  requestAccess: 'Request access',
  subscribe: 'Subscribe',
  details: 'Details',
  getHelp: 'Get help',
  importFiles: 'Import files',
  sample: 'Use sample data',
  suggestions: 'Suggestions',
  checklist: 'Getting started',
  complete: 'Complete',
  todo: 'To do',
  help: 'Help',
  external: 'external link',
  tutorial: 'Tutorial',
  openTutorial: 'Open tutorial',
  dismiss: 'Dismiss',
  undo: 'Undo',
  retryCountdown: 'Retrying in {count} s',
  information: 'More information',
  emptyView: 'Empty state',
  noChanges: 'No changes.',
  changed: 'Message changed to {message}.',
  illustrationSummary: 'Illustration: {message}',
  actionsSummary: 'Actions: {message}',
  unavailable: '{message} (unavailable)',
  selected: 'selected',
  messageRemoved: 'Message removed.',
  bodyChanged: 'Supporting text changed.',
  illustrationChanged: 'Illustration changed.',
  actionsChanged: 'Available actions changed.',
  fileSelected: '{count} file selected.',
  filesSelected: '{count} files selected.',
} as const;

const spanish: Partial<Record<keyof typeof english, string>> = {
  welcome: 'Te damos la bienvenida',
  firstDescription: 'Crea tu primer elemento para empezar.',
  noResults: 'Sin resultados',
  resultsDescription: 'Prueba otra búsqueda o borra los filtros.',
  allDone: 'Todo listo',
  completedDescription: 'No quedan tareas pendientes.',
  error: 'Se produjo un error',
  errorDescription: 'Inténtalo de nuevo o contacta a soporte.',
  access: 'Se requiere acceso',
  forbiddenDescription: 'Solicita acceso para continuar.',
  offline: 'No tienes conexión',
  offlineDescription: 'Verifica tu conexión e inténtalo de nuevo.',
  comingSoon: 'Próximamente',
  subscribeDescription: 'Suscríbete para recibir novedades.',
  noItems: 'No hay elementos',
  loading: 'Cargando…',
  create: 'Crear elemento',
  clear: 'Borrar filtros',
  clearCount: 'Borrar filtros ({count})',
  retry: 'Reintentar',
  requestAccess: 'Solicitar acceso',
  subscribe: 'Suscribirse',
  details: 'Detalles',
  getHelp: 'Obtener ayuda',
  importFiles: 'Importar archivos',
  sample: 'Usar datos de ejemplo',
  suggestions: 'Sugerencias',
  checklist: 'Primeros pasos',
  complete: 'Completado',
  todo: 'Pendiente',
  help: 'Ayuda',
  external: 'enlace externo',
  tutorial: 'Tutorial',
  openTutorial: 'Abrir tutorial',
  dismiss: 'Descartar',
  undo: 'Deshacer',
  retryCountdown: 'Reintentando en {count} s',
  information: 'Más información',
  emptyView: 'Estado vacío',
  noChanges: 'Sin cambios',
  changed: 'El mensaje cambió: {message}',
  illustrationSummary: 'Ilustración: {message}',
  actionsSummary: 'Acciones: {message}',
  unavailable: '{message} (no disponible)',
  selected: 'seleccionado',
  messageRemoved: 'Se quitó el mensaje.',
  bodyChanged: 'Cambió el texto de apoyo.',
  illustrationChanged: 'Cambió la ilustración.',
  actionsChanged: 'Cambiaron las acciones disponibles.',
  fileSelected: 'Se seleccionó {count} archivo.',
  filesSelected: 'Se seleccionaron {count} archivos.',
};

export type WarEmptyStateMessageKey = keyof typeof english;
export type WarEmptyStateMessage =
  | string
  | Readonly<{
      argument: 'count' | 'message';
      type: 'plural' | 'select';
      variants: Readonly<Record<string, string>>;
    }>;
export type WarEmptyStateMessages = Partial<
  Record<WarEmptyStateMessageKey, WarEmptyStateMessage>
>;

type Values = Readonly<Record<string, string | number>>;

export function localizedNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  try {
    return formatNumber(value, locale, options);
  } catch {
    return formatNumber(value, locale);
  }
}

type MessageDefinition = Exclude<
  NonNullable<WarEmptyStateMessages[WarEmptyStateMessageKey]>,
  string
>;

/** Picks the plural or select variant of a message definition, or undefined when none applies. @exception default-path */
function resolveVariant(
  input: MessageDefinition | string | undefined,
  values: Values,
  locale: string,
): string | undefined {
  if (
    !input ||
    typeof input !== 'object' ||
    !input.variants ||
    typeof input.variants.other !== 'string'
  )
    return undefined;
  const value = values[input.argument];
  const name =
    input.type === 'plural' && typeof value === 'number'
      ? new Intl.PluralRules(locale).select(value)
      : input.type === 'select' && typeof value === 'string'
        ? value
        : 'other';
  const exact =
    typeof value === 'number' ? input.variants[`=${value}`] : undefined;
  const variant =
    exact ??
    (Object.hasOwn(input.variants, name)
      ? input.variants[name]
      : input.variants.other);
  return typeof variant === 'string' ? variant : undefined;
}

/** Wraps a template in brackets and doubles its vowels to expose untranslated text. */
function formatPseudoLocale(template: string): string {
  return `［${template
    .split(/(\{[\w-]+\})/)
    .map((part, index) =>
      index % 2 ? part : part.replace(/[aeiou]/gi, (char) => `${char}${char}`),
    )
    .join('')}］`;
}

/** Returns the localized text of a message key. @exception default-path */
export function getEmptyStateMessage(
  key: WarEmptyStateMessageKey,
  locale: string,
  catalog: WarEmptyStateMessages | undefined,
  values: Values = {},
  numberOptions: Intl.NumberFormatOptions = {},
  pseudo = false,
): string {
  const translation =
    new Intl.Locale(resolveLocale(locale)).language === 'es'
      ? spanish[key]
      : undefined;
  const input =
    catalog && Object.hasOwn(catalog, key) ? catalog[key] : undefined;
  const fallback = translation ?? english[key];
  let template = typeof input === 'string' ? input : fallback;
  const variant = resolveVariant(input, values, locale);
  if (variant !== undefined) template = variant;
  if (pseudo) template = formatPseudoLocale(template);
  return template.replace(
    /\{([\w-]+)\}|#/g,
    (match, name: string | undefined) => {
      const value = name ? values[name] : values.count;
      return typeof value === 'number'
        ? localizedNumber(value, locale, numberOptions)
        : (value ?? match);
    },
  );
}

/** Normalizes mixed Latin, Arabic-Indic and Devanagari digits in integer attributes. */
export function numericAttribute(value: string | null): number {
  const digits = (value ?? '').replace(/[٠-٩۰-۹०-९]/g, (char) => {
    const code = char.codePointAt(0) ?? 0;
    const base = code >= 0x966 ? 0x966 : code >= 0x6f0 ? 0x6f0 : 0x660;
    return String(code - base);
  });
  return /^\s*\d+\s*$/.test(digits) ? Number(digits) : 0;
}

export function shortenText(
  value: string,
  locale: string,
  limit: number,
): string {
  const graphemes = Array.from(
    new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(value),
    ({ segment }) => segment,
  );
  if (graphemes.length <= limit) return value;
  const start = Math.ceil((limit - 1) / 2);
  const end = Math.floor((limit - 1) / 2);
  return `${graphemes.slice(0, start).join('')}…${graphemes.slice(-end).join('')}`;
}
export { getEmptyStateMessage as emptyStateMessage };
