import type { WarSpeedDial } from '@warlockcode/warui';
import { defineFeatureDemo } from './feature-demo.js';

export const warSpeedDialExample = defineFeatureDemo<WarSpeedDial>({
  tag: 'war-speed-dial',
  name: 'WarSpeedDial',
  attributes: [
    ['label', 'Create'],
    ['icon', '+'],
  ],
  events: ['war-toggle', 'war-select'],
  prepare: (element) => {
    element.actions = [
      { id: 'copy', label: 'Copy', icon: '⧉' },
      { id: 'share', label: 'Share', icon: '↗' },
      { id: 'print', label: 'Print', icon: '⎙' },
    ];
    // Room for the dial to open upwards inside the demo box.
    element.style.marginBlockStart = '11rem';
  },
});
