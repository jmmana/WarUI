import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F02', {
  title: 'Server-loaded options',
  text: 'Options load with a spinner text, errors can retry and old requests cancel.',
  setup({ element, button }) {
    let attempt = 0;
    element.options = undefined;
    element.loadItems = () =>
      new Promise((resolve, reject) => {
        setTimeout(() => {
          attempt += 1;
          if (attempt === 1) reject(new Error('offline'));
          else resolve([{ value: 'eu', label: 'Europe' }]);
        }, 600);
      });
    button('Reload', () => element.retry());
  },
});
