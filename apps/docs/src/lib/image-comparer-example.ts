import type { WarImageComparer } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';
import { picture } from './sample-pictures.js';

export const warImageComparerExample = defineKitExample<WarImageComparer>({
  tag: 'war-image-comparer',
  react: 'WarImageComparer',
  events: ['war-change', 'war-compare', 'war-review', 'war-drag-end'],
  prepare(comparer) {
    comparer.setAttribute('label', 'Harbour, day and night');
    comparer.beforeSrc = picture('Harbour', 205);
    comparer.afterSrc = picture('Harbour', 205, { night: true });
  },
  show: (comparer) => comparer.reset(),
});
