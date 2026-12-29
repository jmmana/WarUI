import { check, pickerExample, show } from '../../lib/datetime-example.js';

const VIEWS = ['day', 'month', 'year', 'decade'] as const;

export default pickerExample({
  featureId: 'DATE-A05-F23',
  title: 'Controlled view state and events',
  description:
    'The buttons own the view. Drilling and the title only ask for one, and the page answers by setting currentView.',
  expectedBehavior:
    'The buttons change the view; a title click or a cell raises current-view-change, which the page applies when "Follow the picker" is on.',
  controls: [
    check('follow', 'Follow the picker', true),
    check('log', 'Event log', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'currentView',
      type: 'ViewName | undefined',
      description: 'Set it to control the view.',
    },
    {
      kind: 'Method',
      name: 'setView(view)',
      type: 'boolean',
      description: 'False outside minView and maxView.',
    },
    {
      kind: 'Event',
      name: 'war-current-view-change',
      type: '{ view, previousView, from, to, activeDate, reason }',
      description: 'A view was asked for.',
    },
    {
      kind: 'Event',
      name: 'war-active-date-change',
      type: '{ activeDate }',
      description: 'The active day moved.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: () => ({
    valueType: 'date',
    ...{ mode: 'date', currentView: 'month' },
  }),
  setup(h, v) {
    h.el.show();
    for (const view of VIEWS)
      h.button(`View: ${view}`, () => {
        h.el.currentView = view;
      });
    h.el.addEventListener('war-current-view-change', (e) => {
      const { to } = (e as CustomEvent<{ to: (typeof VIEWS)[number] }>).detail;
      if (v.follow) h.el.currentView = to;
    });
    for (const name of ['war-current-view-change', 'war-active-date-change'])
      h.el.addEventListener(name, (e) => {
        if (v.log) h.log(`${name} ${show((e as CustomEvent).detail)}`);
      });
  },
});
