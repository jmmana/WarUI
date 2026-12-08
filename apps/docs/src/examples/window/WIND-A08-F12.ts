import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F12',
  title: 'Token export and strict styles',
  description:
    'All tokens can be exported as CSS text; styles are constructable sheets and CSSOM writes, with no style tags in the shadow root.',
  expected: 'Export the tokens and count the inline style elements.',
  setup: ({ win, button, log }) => {
    button('Export tokens', async () => {
      const { exportWindowTokens } = await import('@warlockcode/warui');
      log(exportWindowTokens(win));
    });
    button('Count <style> tags', () =>
      log(String(win.shadowRoot?.querySelectorAll('style').length)),
    );
  },
});
