export const colorsOf = {
  western: ['var(--war-color-success)', 'var(--war-color-danger)'],
  eastern: ['var(--war-color-danger)', 'var(--war-color-success)'],
  accessible: ['var(--war-color-info)', 'var(--war-color-warning)'],
} as const;

export const ownPane = new Set(['rsi', 'macd', 'stochastic', 'atr']);

export const shapeTypes = new Set(['heikin', 'renko', 'range', 'linebreak']);
