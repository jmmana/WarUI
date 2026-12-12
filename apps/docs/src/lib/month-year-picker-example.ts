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
  ],
  prepare(picker) {
    picker.label = 'Period';
    picker.viewYear = 2025;
  },
  show: (picker) => picker.show(),
  showLabel: 'Open picker',
});
