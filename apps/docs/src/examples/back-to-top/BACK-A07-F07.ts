import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F07', title: 'Plural-aware announcements',
  description: 'Use locale plural categories in validated message templates and spoken output.',
  expectedBehavior: 'Adjust the item count and inspect the selected plural form.',
  controls: [choice('count', 'Items', '5', ['0', '1', '2', '5'])],
  setup(button, values) {
    const count = Number(values.count);
    setLocaleValue(button, 'locale', 'pl');
    setLocaleValue(button, 'messageFormat', {
      type: 'plural', argument: 'count',
      variants: { one: '# element', few: '# elements', many: '# elements', other: '# elements' },
    });
    const text = callLocaleMethod(button, 'formatMessageTemplate', { count });
    return `${String(text)} (category: ${String(callLocaleMethod(button, 'pluralCategory', count))}).`;
  },
});
