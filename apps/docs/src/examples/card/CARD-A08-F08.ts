import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F08',
  title: 'Brand and white-label token packages',
  expectedBehavior:
    'One call restyles the card; missing tokens fall back and low-contrast packages are refused.',
  controls: [
    choice('brand', 'Brand', 'forest', [
      'none',
      'forest',
      'sunset',
      'low-contrast',
    ]),
  ],
  attributes: { heading: 'Brand' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Brand' },
  apply: (card, values) => {
    const brands: Record<string, Record<string, string>> = {
      forest: {
        background: '#e8f5e9',
        foreground: '#12301a',
        'border-color': '#2e7d32',
        radius: '1rem',
      },
      sunset: {
        background: '#fff3e0',
        foreground: '#3e1f00',
        'border-color': '#ef6c00',
        radius: '0.25rem',
      },
      'low-contrast': { background: '#777777', foreground: '#888888' },
    };
    const brand = brands[String(values.brand)];
    const host = card as HTMLElement & {
      applyBrandTokens?: (tokens: Record<string, string>) => unknown;
    };
    if (brand) host.applyBrandTokens?.(brand);
  },
});
