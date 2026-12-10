import { formatDateLabel } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F06',
  title: 'Locale-aware date and time labels',
  description: 'Date and time labels in chrome use Intl.DateTimeFormat for the active locale and an explicit time zone.',
  expectedBehavior: 'The same instant renders with the order, month names and 12 or 24 hour clock of the selected locale.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['en', 'es', 'de', 'ja']) },
    { name: 'tz', label: 'Time zone', type: 'select', default: 'UTC', options: selectOptions(['UTC', 'America/Mexico_City', 'Asia/Tokyo']) },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.locale = String(values.locale);
    const when = new Date(Date.UTC(2026, 11, 9, 18, 30));
    addTable(target, 'Date labels', ['Label', 'Value'], [
      ['Last saved', formatDateLabel(when, String(values.locale), { dateStyle: 'long', timeStyle: 'short' }, String(values.tz))],
      ['Node modified', formatDateLabel(when, String(values.locale), { dateStyle: 'short' }, String(values.tz))],
    ]);
  },
});
