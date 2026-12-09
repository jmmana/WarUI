import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F16',
  'Dependent / Cascading Combos',
  'The city list depends on the chosen country and resets when it changes.',
  [],
  {
    setup(box) {
      const cities: Record<string, string[]> = {
        Colombia: ['Bogotá', 'Cali', 'Medellín'],
        Germany: ['Berlin', 'Hamburg'],
        Japan: ['Osaka', 'Tokyo'],
      };
      const city = box.ownerDocument.createElement(
        'war-combo-box',
      ) as typeof box;
      city.label = 'City';
      city.disabled = true;
      box.addEventListener('war-change', () => {
        city.options = cities[String(box.value)] ?? [];
        city.disabled = !cities[String(box.value)];
        city.value = '';
      });
      queueMicrotask(() => box.after(city));
    },
  },
);
