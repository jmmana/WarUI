/** Weekday x hour matrix filter: selected (day, hour) cells; days 0=Sunday in the matrix zone offset. */
export function createGridTimeMatrix(zoneOffsetMinutes = 0) {
  const cells = new Set<string>();
  const key = (d: number, h: number) => `${d}:${h}`;
  return {
    toggle: (day: number, hour: number) =>
      cells.has(key(day, hour))
        ? cells.delete(key(day, hour))
        : cells.add(key(day, hour)),
    selectPreset(preset: 'workHours' | 'weekend' | 'nights') {
      cells.clear();
      for (let d = 0; d < 7; d++)
        for (let h = 0; h < 24; h++) {
          const weekday = d >= 1 && d <= 5;
          if (
            (preset === 'workHours' && weekday && h >= 9 && h < 17) ||
            (preset === 'weekend' && !weekday) ||
            (preset === 'nights' && (h >= 22 || h < 6))
          )
            cells.add(key(d, h));
        }
    },
    test(date: Date): boolean {
      const local = new Date(date.getTime() + zoneOffsetMinutes * 60000);
      return cells.has(key(local.getUTCDay(), local.getUTCHours()));
    },
    get size() {
      return cells.size;
    },
  };
}
