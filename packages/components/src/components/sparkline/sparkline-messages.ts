export interface WarSparklineMessages {
  sparkline: string;
  empty: string;
  error: string;
  up: string;
  down: string;
  flat: string;
  /** `{count}`, `{min}`, `{max}`, `{last}`, `{direction}` are replaced. */
  summaryDirection: string;
  summaryExtremes: string;
  summaryLast: string;
  pointsOne: string;
  pointsOther: string;
  pointsFew?: string;
  pointsMany?: string;
  position: string;
  data: string;
  point: string;
  value: string;
  chart: string;
  table: string;
  target: string;
  comparative: string;
}

export const warSparklineLocales: Record<string, WarSparklineMessages> = {
  en: {
    sparkline: 'Sparkline',
    empty: 'No data',
    error: 'Data could not be read',
    up: 'Trending up',
    down: 'Trending down',
    flat: 'Flat',
    summaryDirection: '{direction}.',
    summaryExtremes: 'Lowest {min}, highest {max}.',
    summaryLast: 'Last value {last}.',
    pointsOne: '{count} point.',
    pointsOther: '{count} points.',
    position: '{index} of {count}',
    data: 'Sparkline data',
    point: 'Point',
    value: 'Value',
    chart: 'Show chart',
    table: 'Show table',
    target: 'Target',
    comparative: 'Comparative',
  },
  es: {
    sparkline: 'Minigráfico',
    empty: 'Sin datos',
    error: 'No se pudieron leer los datos',
    up: 'Tendencia al alza',
    down: 'Tendencia a la baja',
    flat: 'Estable',
    summaryDirection: '{direction}.',
    summaryExtremes: 'Mínimo {min}, máximo {max}.',
    summaryLast: 'Último valor {last}.',
    pointsOne: '{count} punto.',
    pointsOther: '{count} puntos.',
    position: '{index} de {count}',
    data: 'Datos del minigráfico',
    point: 'Punto',
    value: 'Valor',
    chart: 'Ver gráfico',
    table: 'Ver tabla',
    target: 'Objetivo',
    comparative: 'Comparativo',
  },
};

/** Adds or extends a language; missing keys fall back to English. */
export function registerSparklineLocale(
  locale: string,
  messages: Partial<WarSparklineMessages>,
): void {
  warSparklineLocales[locale] = {
    ...warSparklineLocales['en']!,
    ...warSparklineLocales[locale],
    ...messages,
  };
}

export function sparklineMessages(
  locale: string,
  overrides: Readonly<Record<string, string | undefined>> = {},
): WarSparklineMessages {
  const found =
    warSparklineLocales[locale] ??
    warSparklineLocales[locale.split('-')[0]!] ??
    warSparklineLocales['en']!;
  const result = { ...found };
  for (const [key, value] of Object.entries(overrides))
    if (value !== undefined && key in result)
      (result as unknown as Record<string, string>)[key] = value;
  return result;
}
