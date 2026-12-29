/** The texts of the rules and of free time, replaceable with the `messages` option. */

/** Puts the values in place of the `{name}` marks of a template. */
export function formatTemplate(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
}

/** The text of `messages[key]`, else the English one. */
export function formatText(messages: Readonly<Record<string, string>> | null, key: string, english: string, values: Readonly<Record<string, string | number>> = {}): string {
  const given: unknown = messages?.[key];
  return formatTemplate(typeof given === 'string' ? given : english, values);
}

/** The English text of each reason a change can be refused. */
export const RULE_MESSAGES: Readonly<Record<string, string>> = {
  overlap: '{who} is already booked {from}–{to}.',
  capacity: '{who} has {remaining} of {capacity} left at that time.',
  'invalid-load': 'The load of an event must be a positive number.',
  'business-hours': 'That time is outside business hours.',
  'min-duration': 'The event must last at least {minutes} minutes.',
  'max-duration': 'The event can last at most {minutes} minutes.',
  'min-notice': 'Changes must start at least {limit} from now.',
  'max-horizon': 'Changes can start at most {limit} from now.',
  clamped: 'Stopped at the limit of {minutes} minutes.',
  locked: '{who} is locked.',
  blackout: 'Blocked: {label}',
  availability: '{who} is not available at that time.',
  buffer: '{who} needs {minutes} minutes free between them.',
  'disabled-date': 'That day is not available.',
  'read-only': 'The calendar is read only.',
  'not-allowed': 'That change is not allowed.',
  dependency: '{successor} cannot {mine} until {wait}{predecessor} {theirs}.',
  checking: 'Checking…',
  'no-suggestions': 'No other time is free.',
  taken: 'That time was just taken.',
  custom: 'The change breaks the rule "{rule}".',
};
