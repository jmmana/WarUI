/** Resolves `today`, `-30d`, `+2w`, `-1m`, `+1y` against a reference ISO day; other text is returned as is. */
export function resolveRelativeBound(text: string, today: string): string {
  const t = text.trim().toLowerCase();
  if (t === 'today') return today;
  const m = /^([+-]\d+)([dwmy])$/.exec(t);
  if (!m) return text;
  const n = Number(m[1]);
  const d = new Date(`${today}T00:00:00Z`);
  const unit = m[2];
  if (unit === 'd') d.setUTCDate(d.getUTCDate() + n);
  else if (unit === 'w') d.setUTCDate(d.getUTCDate() + n * 7);
  else if (unit === 'm') d.setUTCMonth(d.getUTCMonth() + n);
  else d.setUTCFullYear(d.getUTCFullYear() + n);
  return d.toISOString().slice(0, 10);
}

/** Days from start to end inclusive, optionally leaving out disabled days. */
export function spanDays(
  start: string,
  end: string,
  disabled?: (day: string) => boolean,
): number {
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  let count = 0;
  for (let t = a; t <= b && count < 5000; t += 86_400_000) {
    if (!disabled?.(new Date(t).toISOString().slice(0, 10))) count++;
  }
  return count;
}

export const DEFAULT_VIOLATION_MESSAGES: Record<string, string> = {
  'min-length': 'The range is too short.',
  'max-length': 'The range is too long.',
  'disabled-inside': 'The range includes unavailable dates.',
  order: 'The end must not be before the start.',
  incomplete: 'Choose an end date.',
  'bad-input': 'Enter a valid date range.',
  required: 'Choose a date range.',
};

export type WarDateTimePickerValidateOn = 'change' | 'blur' | 'submit';
export type WarDateTimePickerErrorDisplay = 'inline' | 'none';
