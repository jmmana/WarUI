import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch12Demos: Record<string, Feature> = {
  'DATE-A21-F04': {
    title: 'Component-level focus and blur',
    behaviour:
      'focus fires once when focus enters the picker from outside and blur once when it leaves; moving between cells inside fires neither. relatedTarget is reported.',
    props: base,
    setup: (h) => {
      h.el.addEventListener('war-focus', () => h.log('focus'));
      h.el.addEventListener('war-blur', () => h.log('blur'));
      h.button('Outside button', () => h.log('outside clicked'));
    },
  },
  'DATE-A10-F26': {
    title: 'Multi-month rendering performance',
    behaviour:
      'debugRender counts the day cells drawn; three months render about 90 cells and refreshCells() redraws them on demand.',
    props: { ...base, numberOfMonths: 3, debugRender: true },
    setup: (h) => {
      h.button('refreshCells()', () => h.el.refreshCells());
      h.button('Show stats', () => h.log(JSON.stringify(h.el.renderStats)));
    },
  },
};
