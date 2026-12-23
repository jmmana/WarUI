/* ---------- Formatting (CHAT-A12) ---------- */

/** Relative day label (`Today`, `Yesterday`) or a locale date. */
export function formatChatDate(
  time: number,
  locale = 'en',
  now = Date.now(),
  labels: { today: string; yesterday: string } = { today: 'Today', yesterday: 'Yesterday' },
): string {
  const day = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const diff = Math.round((day(now) - day(time)) / 86_400_000);
  if (diff === 0) return labels.today;
  if (diff === 1) return labels.yesterday;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(time);
}


export const formatChatNumber = (n: number, locale = 'en'): string =>
  new Intl.NumberFormat(locale).format(n);
