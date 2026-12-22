export type WarPasswordInputTimeUnit =
  'second' | 'minute' | 'hour' | 'day' | 'year';

/** Average offline crack time at ten billion guesses per second. */
export function crackTime(bits: number): {
  value: number;
  unit: WarPasswordInputTimeUnit;
} {
  const seconds = 2 ** Math.max(0, bits - 1) / 1e10;
  const steps: readonly (readonly [WarPasswordInputTimeUnit, number])[] = [
    ['year', 31_536_000],
    ['day', 86_400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of steps)
    if (seconds >= size)
      return { value: Math.min(Math.round(seconds / size), 1e9), unit };
  return { value: Math.round(seconds), unit: 'second' };
}
