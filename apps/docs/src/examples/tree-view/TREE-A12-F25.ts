import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F25',
  title: 'Input methods and direction',
  description: 'Composed and right-to-left names.',
  expectedBehavior:
    'Enter and Escape go to the input method while composing; validation waits for the composed text.',
  script: "tree.dir = 'auto';",
  items: () => [
    { id: 'en', label: 'Report.txt', lang: 'en' },
    { id: 'ja', label: '予算.xlsx', lang: 'ja' },
    { id: 'ar', label: 'تقرير.txt', lang: 'ar' },
    { id: 'mix', label: 'תקציב 2025.pdf', lang: 'he' },
  ],
  controls: [createChoice('direction', 'Direction', ['auto', 'ltr', 'rtl'])],
  properties: (values) => ({
    dir: String(values.direction),
    editRules: { maxLength: 40, noBidiControls: true },
  }),
});
