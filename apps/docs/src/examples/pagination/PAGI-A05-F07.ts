import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F07',
  title: 'Custom Render Slot',
  description: 'The info slot replaces the summary with your own markup.',
  expected: 'The slotted text follows getRangeInfo() on every change.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ doc, element }) {
    const custom = doc.createElement('strong');
    custom.slot = 'info';
    element.append(custom);
    const show = async () => {
      await element.updateComplete;
      const info = element.getRangeInfo();
      custom.textContent = `★ ${info.start}-${info.end}`;
    };
    element.addEventListener('war-page-change', () => void show());
    void show();
  },
});
