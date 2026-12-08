export interface WarGaugeMessages {
  gauge: string;
  emptyText: string;
  loading: string;
  aboveMax: string;
  belowMin: string;
  rangePrefix: string;
  targetLabel: string;
  /** `{value}`, `{min}`, `{max}` are replaced. */
  summary: string;
  range: string;
  from: string;
  to: string;
  showTable: string;
  showGauge: string;
}

export const warGaugeLocales: Record<string, WarGaugeMessages> = {
  en: {
    gauge: 'Gauge',
    emptyText: 'No data',
    loading: 'Loading',
    aboveMax: 'above maximum',
    belowMin: 'below minimum',
    rangePrefix: 'range',
    targetLabel: 'Target',
    summary: '{value} on a scale from {min} to {max}',
    range: 'Range',
    from: 'From',
    to: 'To',
    showTable: 'Show table',
    showGauge: 'Show gauge',
  },
  es: {
    gauge: 'Medidor',
    emptyText: 'Sin datos',
    loading: 'Cargando',
    aboveMax: 'sobre el máximo',
    belowMin: 'bajo el mínimo',
    rangePrefix: 'rango',
    targetLabel: 'Meta',
    summary: '{value} en una escala de {min} a {max}',
    range: 'Rango',
    from: 'Desde',
    to: 'Hasta',
    showTable: 'Ver tabla',
    showGauge: 'Ver medidor',
  },
  ar: {
    gauge: 'مقياس',
    emptyText: 'لا توجد بيانات',
    loading: 'جارٍ التحميل',
    aboveMax: 'فوق الحد الأقصى',
    belowMin: 'تحت الحد الأدنى',
    rangePrefix: 'النطاق',
    targetLabel: 'الهدف',
    summary: '{value} على مقياس من {min} إلى {max}',
    range: 'النطاق',
    from: 'من',
    to: 'إلى',
    showTable: 'عرض الجدول',
    showGauge: 'عرض المقياس',
  },
};

export function registerGaugeLocale(
  locale: string,
  messages: Partial<WarGaugeMessages>,
): void {
  const base = locale.toLowerCase().split('-')[0]!;
  warGaugeLocales[locale.toLowerCase()] = {
    ...(warGaugeLocales[base] ?? warGaugeLocales['en']!),
    ...messages,
  };
}
