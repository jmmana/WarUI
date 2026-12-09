import type { WarSplitButton } from '@warlockcode/warui';
import { defineFeatureDemo } from './feature-demo.js';

export const warSplitButtonFeature = defineFeatureDemo<WarSplitButton>({
  tag: 'war-split-button',
  name: 'WarSplitButton',
  attributes: [['label', 'Save draft']],
  events: [
    'war-click',
    'war-toggle',
    'war-select',
    'war-action-complete',
    'war-action-error',
    'war-blocked',
  ],
  prepare: (element) => {
    element.items = [
      { id: 'publish', label: 'Save and publish', icon: '↗' },
      { id: 'template', label: 'Save as template', icon: '+' },
      { id: 'discard', label: 'Discard draft', icon: '×', destructive: true },
    ];
  },
});
