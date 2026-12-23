/** Time text shared by the audio and video players. */

/** Formats seconds as m:ss or h:mm:ss with locale digits. */
export function formatMediaTime(
  seconds: number,
  locale = 'en',
  numberingSystem = '',
): string {
  const safe =
    Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const options = numberingSystem ? { numberingSystem } : {};
  const two = new Intl.NumberFormat(locale, {
    ...options,
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const one = new Intl.NumberFormat(locale, { ...options, useGrouping: false });
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return h
    ? `${one.format(h)}:${two.format(m)}:${two.format(s)}`
    : `${one.format(m)}:${two.format(s)}`;
}

/** Spoken form such as "1 minute 5 seconds". */
export function getSpokenMediaTime(seconds: number, locale = 'en'): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const parts: string[] = [];
  const unit = (value: number, u: 'hour' | 'minute' | 'second') =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: u,
      unitDisplay: 'long',
    }).format(value);
  if (safe >= 3600) parts.push(unit(Math.floor(safe / 3600), 'hour'));
  if (safe >= 60) parts.push(unit(Math.floor((safe % 3600) / 60), 'minute'));
  parts.push(unit(safe % 60, 'second'));
  return parts.join(' ');
}
