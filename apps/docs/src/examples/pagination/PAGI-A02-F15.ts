import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F15',
  title: 'Page Number Formatting',
  description: 'formatPage changes how page numbers are written.',
  expected: 'Switch between padded, Roman-style and Arabic digits.',
  attributes: [['total-pages', '20']],
  setup({ element, button }) {
    button('Padded', () => {
      element.formatPage = (page: number) => String(page).padStart(2, '0');
    });
    button('Arabic digits', () => {
      element.formatPage = (page: number) =>
        new Intl.NumberFormat('ar-EG').format(page);
    });
  },
});
