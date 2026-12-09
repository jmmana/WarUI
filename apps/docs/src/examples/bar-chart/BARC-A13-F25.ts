import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F25',
  title: 'Edit announcements',
  description: 'Edit announcements.',
  expectedBehavior: 'Screen readers hear each change with your wording.',
  code: "  editing: { enabled: true, announcements: true, announcementTemplates: { commit: '{category} is now {value}' } }, buttons: [['Set March to 70', (c) => c.setValue('Mar', undefined, 70)]],",
  props: {
    editing: {
      enabled: true,
      announcements: true,
      announcementTemplates: { commit: '{category} is now {value}' },
    },
    buttons: [['Set March to 70', (c) => c.setValue('Mar', undefined, 70)]],
  },
});
