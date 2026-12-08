import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F08',
  title: 'Locale switching',
  expectedBehavior: 'The code is kept and an event reports the change.',
  controls: [],
  attributes: () => [
    ['state', 'error'],
    ['value', '123'],
  ],
  setup: (el, { say, button }) => {
    el.addEventListener('war-localechange', (event: Event) =>
      say(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Español', () => (el.locale = 'es'));
    button('English', () => (el.locale = 'en'));
  },
});
