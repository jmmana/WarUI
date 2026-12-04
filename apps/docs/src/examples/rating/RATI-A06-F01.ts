import { ratingExample } from '../../lib/rating-example.js';

const clamp = (value: unknown, min: number, max: number, fallback: number) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.min(max, Math.max(min, number))
    : fallback;
};

function css(values: Readonly<Record<string, string | boolean | number>>) {
  const color = String(values.color || 'var(--war-color-primary)');
  const gap = clamp(values.gap, 2, 16, 4);
  const size = clamp(values.size, 16, 40, 24);
  return `--war-rati-active-color: ${color}; --war-rati-gap: ${gap}px; --war-rati-size: ${size}px;`;
}

export default ratingExample(
  'RATI-A06-F01',
  'Semantic --war-rati-* token system',
  'Updates WarRating immediately and outputs valid CSS token overrides.',
  [
    {
      name: 'color',
      label: 'Active color',
      type: 'text',
      default: 'var(--war-color-primary)',
    },
    { name: 'gap', label: 'Gap (px)', type: 'number', default: 4, min: 2, max: 16 },
    { name: 'size', label: 'Size (px)', type: 'number', default: 24, min: 16, max: 40 },
  ],
  [
    ['default-value', '3'],
    ['style', '--war-rati-active-color: var(--war-color-primary)'],
  ],
  {
    configure: (values) => [
      ['default-value', '3'],
      ['style', css(values)],
    ],
    wire: (element, out) => {
      const doc = element.ownerDocument;
      const pre = doc.createElement('pre');
      pre.textContent = `war-rating {\n  ${(element.getAttribute('style') ?? '').split('; ').join(';\n  ')}\n}`;
      element.parentElement?.append(pre);
      out('Pick a value to see war-change');
    },
  },
);
