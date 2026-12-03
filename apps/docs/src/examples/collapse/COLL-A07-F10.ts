import { collapseExample } from '../../lib/collapse-example.js';

const names = ['Zebra', 'Örn', 'Ärlig', 'Ålder', 'apa'];

export default collapseExample(
  'COLL-A07-F10',
  'Locale-aware sorting and labels',
  'The order and the position values follow the locale rules.',
  {
    name: 'locale',
    label: 'Locale',
    type: 'select',
    default: 'sv',
    options: [
      { value: 'sv', label: 'Swedish' },
      { value: 'de', label: 'German' },
      { value: 'en', label: 'English' },
    ],
  },
  { 'max-label-length': '4', abbreviate: '' },
  (panel, value, target) => {
    panel.locale = String(value);
    panel.label = 'Alphabet order';
    const list = target.ownerDocument.createElement('div');
    list.setAttribute('role', 'list');
    const sorted = panel.sortLabels(names);
    sorted.forEach((label, index) => {
      const item = target.ownerDocument.createElement('war-collapse');
      item.setAttribute('label', label);
      item.setAttribute('locale', String(value));
      item.setAttribute('item-position', String(index + 1));
      item.setAttribute('item-count', String(sorted.length));
      list.append(item);
    });
    target.append(list);
  },
);
