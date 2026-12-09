import type {
  WarDropdownButton,
  WarDropdownButtonItem,
} from '@warlockcode/warui';
import { defineFeatureDemo } from './feature-demo.js';

export const menuItems = (): WarDropdownButtonItem[] => [
  { id: 'new', label: 'New file', icon: '+', shortcut: 'mod+n' },
  { id: 'open', label: 'Open', icon: '↗', shortcut: 'mod+o' },
  { id: 'rename', label: 'Rename', icon: '✎' },
  { id: 'delete', label: 'Delete', icon: '×', tone: 'danger' },
];

export const warDropdownButtonExample = defineFeatureDemo<WarDropdownButton>({
  tag: 'war-dropdown-button',
  name: 'WarDropdownButton',
  attributes: [['label', 'Actions']],
  events: [
    'war-open-change',
    'war-select',
    'war-change',
    'war-click',
    'war-search',
    'war-navigate',
    'war-action-error',
    'war-blocked',
    'war-error',
  ],
  prepare: (element) => {
    element.items = menuItems();
  },
});
