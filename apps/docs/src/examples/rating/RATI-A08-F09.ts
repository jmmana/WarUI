import { ratingExample } from '../../lib/rating-example.js';

const members: Record<string, string> = {
  Props:
    'value: number | null; max: number | null; allowHalf: boolean; allowClear: boolean; readonly: boolean; disabled: boolean; size: xs | sm | md | lg | xl; icon: RatingIconPreset',
  Events: 'war-change: CustomEvent<WarRatingChangeDetail>; war-hover-change',
  Methods: 'getValue(): number; setValue(value): void; clear(): void; focus()',
  'CSS Parts': 'base; item; label',
  'CSS Tokens':
    '--war-rating-size; --war-rating-active-color; --war-rating-inactive-color; --war-rating-hover-color',
};

export default ratingExample(
  'RATI-A08-F09',
  'TypeScript API explorer',
  'Every public member displays its TypeScript signature.',
  [],
  [['value', '3']],
  {
    configure: () => [['value', '3']],
    wire: (element, out) => {
      out(
        Object.entries(members)
          .map(([group, text]) => `${group}: ${text}`)
          .join(' | '),
      );
    },
  },
);
