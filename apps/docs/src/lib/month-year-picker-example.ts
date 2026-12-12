import type { WarMonthYearPicker } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

export const warMonthYearPickerExample = defineKitExample<WarMonthYearPicker>({
  tag: 'war-month-year-picker',
  react: 'WarMonthYearPicker',
  events: [
    'war-value-change',
    'war-mode-change',
    'war-before-mode-change',
    'war-mode-rejected',
    'war-view-year-change',
    'war-view-change',
    'war-page-change',
    'war-invalid-value',
    'war-invalid-input',
    'war-open',
    'war-close',
    'war-range-start-change',
    'war-range-change',
    'war-range-commit',
    'war-hover-range-change',
    'war-range-swapped',
    'war-range-rejected',
    'war-range-clear',
    'war-panel-view-change',
    'war-preset-select',
    'war-input-error',
    'war-range-drag-start',
    'war-range-drag-end',
    'war-selection-change',
    'war-max-reached',
    'war-validate',
    'war-chip-remove',
    'war-clear',
    'war-bulk-change',
    'war-navigate',
    'war-apply',
    'war-cancel',
    'war-draft-change',
    'war-preset-apply',
  ],
  prepare(picker) {
    picker.label = 'Period';
    picker.viewYear = 2025;
  },
  show: (picker) => picker.show(),
  showLabel: 'Open picker',
});
