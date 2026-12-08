import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F04',
  title: 'Drill-up via header title',
  description: 'Clicking the header title moves up one view until maxView.',
  expectedBehavior:
    'Each title click goes day, month, year, decade and emits header-title-click and view-change.',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'war-header-title-click',
      type: '{ view }',
      description: 'Fires on a title click.',
    },
    {
      kind: 'Property',
      name: 'currentView',
      type: 'ViewName',
      description: 'The view shown.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({ valueType: 'date', ...{ mode: 'date' } }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-header-title-click', (e) => {
      h.log(`header-title-click ${show((e as CustomEvent).detail)}`);
    });
    h.el.addEventListener('war-view-change', (e) => {
      h.log(`view-change ${show((e as CustomEvent).detail)}`);
    });
  },
});
