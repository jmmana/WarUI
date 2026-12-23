export const en = {
  lineChartCrossings: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '{series} crosses {target} once, at {positions}.',
      other: '{series} crosses {target} {count} times, at {positions}.',
    },
  },
  lineChartFilledFrom: '{series}: area filled relative to {value}.',
  lineChartShadedBetween: 'Shaded area between {series} and {target}.',
  lineChartRangeBand: '{series}: range band.',
  lineChartRange: '{low} to {high}',
  lineChartLinkedRange: '{value}, range {low} to {high}',
  lineChartAbove: '{value}, above threshold',
  lineChartBelow: '{value}, below threshold',
  lineChartFilledArea: 'filled area',
  lineChartGradient: 'gradient',
  lineChartHatch: 'diagonal hatch',
  lineChartDots: 'dots',
  lineChartLines: 'horizontal lines',
  lineChartVertical: 'vertical lines',
  lineChartCross: 'crosshatch',
};

export const es = {
  lineChartCrossings: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '{series} cruza {target} una vez, en {positions}.',
      other: '{series} cruza {target} {count} veces, en {positions}.',
    },
  },
  lineChartFilledFrom: '{series}: área rellena respecto a {value}.',
  lineChartShadedBetween: 'Área sombreada entre {series} y {target}.',
  lineChartRangeBand: '{series}: banda de rango.',
  lineChartRange: '{low} a {high}',
  lineChartLinkedRange: '{value}, rango {low} a {high}',
  lineChartAbove: '{value}, sobre el umbral',
  lineChartBelow: '{value}, bajo el umbral',
  lineChartFilledArea: 'área rellena',
  lineChartGradient: 'degradado',
  lineChartHatch: 'rayado diagonal',
  lineChartDots: 'puntos',
  lineChartLines: 'líneas horizontales',
  lineChartVertical: 'líneas verticales',
  lineChartCross: 'cuadrícula cruzada',
};
