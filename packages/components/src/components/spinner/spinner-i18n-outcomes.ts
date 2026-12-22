import type { WarSpinnerStrings } from './spinner-i18n.js';

/** Built-in strings of the outcome, retry, escalation and stage readouts. */
export const OUTCOME_KEYS = [
  'successLabel',
  'errorLabel',
  'retryLabel',
  'patienceHint',
  'delayHint',
  'stageOfTotal',
] as const satisfies readonly (keyof WarSpinnerStrings)[];

type Outcomes = Required<Pick<WarSpinnerStrings, (typeof OUTCOME_KEYS)[number]>>;

/** Outcome strings by base language; other languages read the English ones. */
export const SPINNER_OUTCOMES: Readonly<Record<string, Outcomes>> = {
  en: {
    successLabel: 'Done',
    errorLabel: 'Failed',
    retryLabel: 'Retry',
    patienceHint: 'Still working, thank you for your patience',
    delayHint: 'This is taking longer than expected',
    stageOfTotal: '{label} ({current} of {total})',
  },
  es: {
    successLabel: 'Listo',
    errorLabel: 'Error',
    retryLabel: 'Reintentar',
    patienceHint: 'Seguimos trabajando, gracias por la paciencia',
    delayHint: 'Está tardando más de lo previsto',
    stageOfTotal: '{label} ({current} de {total})',
  },
};
