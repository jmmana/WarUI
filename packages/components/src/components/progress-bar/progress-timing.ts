/** Elapsed time, speed and time left; only the meta feature shows them. */
/**
 * `m:ss` or `h:mm:ss` with locale digits.
 */
export function formatProgressDuration(ms: number, locale = 'en'): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const plain = new Intl.NumberFormat(locale);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = pad.format(total % 60);
  return hours
    ? `${plain.format(hours)}:${pad.format(minutes)}:${seconds}`
    : `${plain.format(minutes)}:${seconds}`;
}

/**
 * Speed (units per second) and remaining time from timed samples.
 */
export function getProgressEstimate(
  samples: readonly { at: number; value: number }[],
  max: number,
): { speed: number; remaining: number } | null {
  const first = samples[0];
  const last = samples.at(-1);
  if (!first || !last || last.at <= first.at || last.value <= first.value)
    return null;
  const speed = ((last.value - first.value) / (last.at - first.at)) * 1000;
  return { speed, remaining: (Math.max(0, max - last.value) / speed) * 1000 };
}
