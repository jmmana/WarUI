export type WarGridRelativeDatePreset =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'last7Days'
  | 'last30Days';

/** Resolves a relative date preset into a [start, end) range in UTC from a reference date; weeks start on Monday. */
export function resolveGridRelativeRange(
  preset: WarGridRelativeDatePreset,
  reference: Date,
): { start: Date; end: Date } {
  const day = (d: Date, offset = 0) =>
    new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + offset),
    );
  const today = day(reference);
  const weekStart = day(reference, -((reference.getUTCDay() + 6) % 7));
  switch (preset) {
    case 'today':
      return { start: today, end: day(today, 1) };
    case 'yesterday':
      return { start: day(today, -1), end: today };
    case 'thisWeek':
      return { start: weekStart, end: day(weekStart, 7) };
    case 'lastWeek':
      return { start: day(weekStart, -7), end: weekStart };
    case 'thisMonth':
      return {
        start: new Date(
          Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), 1),
        ),
        end: new Date(
          Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth() + 1, 1),
        ),
      };
    case 'last7Days':
      return { start: day(today, -6), end: day(today, 1) };
    case 'last30Days':
      return { start: day(today, -29), end: day(today, 1) };
  }
}
