export interface WarCodeViewMessages {
  region: string;
  lineAnnounce: string;
  gotoLine: string;
  copyLines: string;
  calloutMarker: string;
  calloutBack: string;
  calloutLegend: string;
  copy: string;
  copied: string;
  copyFailed: string;
  format: string;
  formatted: string;
  original: string;
  formatFailed: string;
  statusValid: string;
  statusNotChecked: string;
  statusChecking: string;
  statusLimits: string;
  errors: string;
  warnings: string;
  infos: string;
  problems: string;
  nextProblem: string;
  previousProblem: string;
  problemAt: string;
  noProblems: string;
  streamEnded: string;
  streamFailed: string;
  streamingLabel: string;
  truncated: string;
  lines: string;
  hiddenCharacter: string;
  find: string;
  findPlaceholder: string;
  findNext: string;
  findPrevious: string;
  findClose: string;
  matchCase: string;
  wholeWord: string;
  useRegex: string;
  invalidPattern: string;
  searchTooSlow: string;
  categoryFilter: string;
  noMatches: string;
  matchesOne: string;
  matchesOther: string;
  matchPosition: string;
  download: string;
  collapsedLines: string;
  expandedLines: string;
  showMoreChars: string;
  foldedLines: string;
  foldLines: string;
  unfoldLines: string;
  showLess: string;
  copyPath: string;
  expandView: string;
  closeView: string;
  hiddenCount: string;
  explain: string;
  moreActions: string;
  emptyCode: string;
  diffAdded: string;
  diffRemoved: string;
  showUnchanged: string;
  diffSummary: string;
  tokensUnchanged: string;
  tokensChanged: string;
  detected: string;
  linesOne: string;
  formatWhenComplete: string;
  moreLines: string;
}

const en: WarCodeViewMessages = {
  region: 'Code, {language}',
  lineAnnounce: 'Line {n}: {text}',
  gotoLine: 'Go to line',
  copyLines: 'Copy lines {a}-{b}',
  calloutMarker: 'Callout {n}: go to explanation',
  calloutBack: 'Back to callout {n}',
  calloutLegend: 'Callouts',
  copy: 'Copy code',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  format: 'Format',
  formatted: 'Formatted',
  original: 'Original',
  formatFailed: 'Could not format this code; showing it as written.',
  statusValid: 'Syntax looks valid',
  statusNotChecked: 'Not checked',
  statusChecking: 'Checking',
  statusLimits:
    'Only the syntax shape was checked. This does not mean the code is correct, safe or will run.',
  errors: '{n} errors',
  warnings: '{n} warnings',
  infos: '{n} notes',
  problems: 'Problems',
  nextProblem: 'Next problem',
  previousProblem: 'Previous problem',
  problemAt: 'Problem {i} of {n}, line {line}, column {column}: {message}',
  noProblems: 'No problems found by the built-in checks.',
  streamEnded: 'Code complete, {n} lines.',
  streamFailed: 'Code stopped early, {n} lines.',
  streamingLabel: 'Receiving code',
  truncated: 'Showing the first {shown} of {total} characters.',
  lines: '{n} lines',
  hiddenCharacter: 'Hidden character {code}',
  find: 'Find',
  findPlaceholder: 'Find in code',
  findNext: 'Next match',
  findPrevious: 'Previous match',
  findClose: 'Close find',
  matchCase: 'Match case',
  wholeWord: 'Whole word',
  useRegex: 'Regular expression',
  invalidPattern: 'Invalid regular expression',
  searchTooSlow: 'Search stopped: it took too long',
  categoryFilter: 'Only in token category',
  noMatches: 'No matches',
  matchesOne: '1 match',
  matchesOther: '{n} matches',
  matchPosition: 'Match {i} of {n}',
  download: 'Download',
  collapsedLines: 'Show {n} more lines',
  expandedLines: 'Show fewer lines',
  showMoreChars: 'Show {n} more characters',
  foldedLines: '{n} lines hidden',
  foldLines: 'Fold lines',
  unfoldLines: 'Unfold lines',
  showLess: 'Show less',
  copyPath: 'Copy path',
  expandView: 'Expand',
  closeView: 'Close',
  hiddenCount: '{n} hidden',
  explain: 'Explain',
  moreActions: 'More actions',
  emptyCode: 'No code to show.',
  diffAdded: 'Added line',
  diffRemoved: 'Removed line',
  showUnchanged: 'Show {n} unchanged lines',
  diffSummary: '{added} added, {removed} removed',
  tokensUnchanged: 'Tokens unchanged (only spacing and letter case differ)',
  tokensChanged: 'Tokens changed',
  detected: 'Language detected: {language}',
  linesOne: '1 line',
  formatWhenComplete: 'Available when the code is complete',
  moreLines: '{n} more lines are not shown.',
};

const es: WarCodeViewMessages = {
  region: 'Codigo, {language}',
  lineAnnounce: 'Linea {n}: {text}',
  gotoLine: 'Ir a la linea',
  copyLines: 'Copiar lineas {a}-{b}',
  calloutMarker: 'Llamada {n}: ir a la explicacion',
  calloutBack: 'Volver a la llamada {n}',
  calloutLegend: 'Llamadas',
  copy: 'Copiar codigo',
  copied: 'Copiado',
  copyFailed: 'No se pudo copiar',
  format: 'Formatear',
  formatted: 'Formateado',
  original: 'Original',
  formatFailed:
    'No se pudo formatear este codigo; se muestra como esta escrito.',
  statusValid: 'La sintaxis parece valida',
  statusNotChecked: 'Sin revisar',
  statusChecking: 'Revisando',
  statusLimits:
    'Solo se reviso la forma de la sintaxis. No significa que el codigo sea correcto, seguro ni que se ejecute.',
  errors: '{n} errores',
  warnings: '{n} advertencias',
  infos: '{n} notas',
  problems: 'Problemas',
  nextProblem: 'Problema siguiente',
  previousProblem: 'Problema anterior',
  problemAt: 'Problema {i} de {n}, linea {line}, columna {column}: {message}',
  noProblems: 'Las revisiones integradas no encontraron problemas.',
  streamEnded: 'Codigo completo, {n} lineas.',
  streamFailed: 'El codigo se detuvo antes de terminar, {n} lineas.',
  streamingLabel: 'Recibiendo codigo',
  truncated: 'Se muestran los primeros {shown} de {total} caracteres.',
  lines: '{n} lineas',
  hiddenCharacter: 'Caracter oculto {code}',
  find: 'Buscar',
  findPlaceholder: 'Buscar en el codigo',
  findNext: 'Coincidencia siguiente',
  findPrevious: 'Coincidencia anterior',
  findClose: 'Cerrar busqueda',
  matchCase: 'Distinguir mayusculas',
  wholeWord: 'Palabra completa',
  useRegex: 'Expresion regular',
  invalidPattern: 'Expresion regular no valida',
  searchTooSlow: 'Busqueda detenida: tardo demasiado',
  categoryFilter: 'Solo en la categoria de token',
  noMatches: 'Sin coincidencias',
  matchesOne: '1 coincidencia',
  matchesOther: '{n} coincidencias',
  matchPosition: 'Coincidencia {i} de {n}',
  download: 'Descargar',
  collapsedLines: 'Mostrar {n} lineas mas',
  expandedLines: 'Mostrar menos lineas',
  showMoreChars: 'Mostrar {n} caracteres mas',
  foldedLines: '{n} lineas ocultas',
  foldLines: 'Plegar lineas',
  unfoldLines: 'Desplegar lineas',
  showLess: 'Mostrar menos',
  copyPath: 'Copiar ruta',
  expandView: 'Ampliar',
  closeView: 'Cerrar',
  hiddenCount: '{n} ocultos',
  explain: 'Explicar',
  moreActions: 'Mas acciones',
  emptyCode: 'No hay codigo que mostrar.',
  diffAdded: 'Linea agregada',
  diffRemoved: 'Linea eliminada',
  showUnchanged: 'Mostrar {n} lineas sin cambios',
  diffSummary: '{added} agregadas, {removed} eliminadas',
  tokensUnchanged: 'Tokens sin cambios (solo difieren espacios y mayusculas)',
  tokensChanged: 'Tokens cambiados',
  detected: 'Lenguaje detectado: {language}',
  linesOne: '1 linea',
  formatWhenComplete: 'Disponible cuando el codigo esta completo',
  moreLines: 'No se muestran {n} lineas mas.',
};

const catalogs: Record<string, WarCodeViewMessages> = { en, es };

/** Registers or extends a locale; missing keys fall back to English. */
export function registerCodeViewTranslation(
  locale: string,
  messages: Partial<WarCodeViewMessages>,
): void {
  catalogs[locale.toLowerCase()] = { ...en, ...messages };
}

export const warCodeViewLocales = (): string[] => Object.keys(catalogs);

export function codeViewMessages(locale: string): WarCodeViewMessages {
  const key = (locale || 'en').toLowerCase();
  return catalogs[key] ?? catalogs[key.split('-')[0]!] ?? en;
}

export function formatCodeView(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    String(values[k] ?? ''),
  );
}

/** Locale-aware count text with plural rules and digit grouping (CODEV-A13-F12). */
export function countText(
  messages: Pick<WarCodeViewMessages, 'matchesOne' | 'matchesOther'>,
  n: number,
  locale: string,
  one: 'matchesOne' | 'linesOne' = 'matchesOne',
  other: 'matchesOther' | 'lines' = 'matchesOther',
): string {
  const m = messages as unknown as Record<string, string>;
  let rule = n === 1 ? 'one' : 'other';
  let shown = String(n);
  try {
    rule = new Intl.PluralRules(locale || 'en').select(n);
    shown = new Intl.NumberFormat(locale || 'en').format(n);
  } catch {
    /* unknown locale: English rules */
  }
  return formatCodeView(rule === 'one' ? m[one]! : m[other]!, { n: shown });
}
