export interface WarCodeViewMessages {
  region: string;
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
}

const en: WarCodeViewMessages = {
  region: 'Code, {language}',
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
};

const es: WarCodeViewMessages = {
  region: 'Codigo, {language}',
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
