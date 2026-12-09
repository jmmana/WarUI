import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F21',
  title: 'Live Theme Builder and Token Export',
  description: 'Pick tokens live and export them as CSS.',
  expected: 'The exported rule reproduces the preview.',
  attributes: [['total-items', '95']],
  setup({ doc, element, log, button }) {
    const values: Record<string, string> = {};
    for (const token of ['accent', 'surface', 'text', 'border']) {
      const label = doc.createElement('label');
      const input = doc.createElement('input');
      input.type = 'color';
      input.addEventListener('input', () => {
        values[`--war-pagination-${token}`] = input.value;
        element.style.setProperty(`--war-pagination-${token}`, input.value);
      });
      label.append(`${token} `, input, ' ');
      element.before(label);
    }
    button('Export CSS', () =>
      log(
        `war-pagination { ${Object.entries(values)
          .map(([name, value]) => `${name}: ${value};`)
          .join(' ')} }`,
      ),
    );
  },
});
