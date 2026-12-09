import { warSpeedDialExample } from '../../lib/speed-dial-example.js';
import { browserCapabilities } from '../../lib/speed-dial-a09.js';

export default warSpeedDialExample(
  'SPEE-A09-F10',
  'Cross-browser verification (Chromium, Firefox, WebKit/Safari)',
  'The panel lists what this browser supports and runs open, select and Escape dismissal live; the repository Playwright suite runs the same journey in Chromium, Firefox and WebKit.',
  {
    setup: async ({ d, stage, el, button, log, doc }) => {
      const win = doc.defaultView!;
      const table = el('pre');
      table.setAttribute('data-capabilities', '');
      table.textContent = browserCapabilities(win)
        .map(([name, ok]) => `${ok ? 'supported ' : 'missing   '} ${name}`)
        .join('\n');
      stage.append(el('p', win.navigator.userAgent), table);
      button('Run compatibility checks', async () => {
        const results: string[] = [];
        const check = (name: string, ok: boolean) =>
          results.push(`${name}: ${ok ? 'pass' : 'FAIL'}`);
        d.closeDial();
        await d.updateComplete;
        d.openDial();
        await d.updateComplete;
        check('open', d.getAttribute('data-war-open') === 'true');
        d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();
        await d.updateComplete;
        check(
          'select closes the dial',
          d.getAttribute('data-war-open') === 'false',
        );
        d.openDial();
        await d.updateComplete;
        const base =
          d.shadowRoot!.querySelector<HTMLElement>('[part~="base"]')!;
        base.focus();
        base.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            composed: true,
          }),
        );
        await d.updateComplete;
        await new Promise((done) => setTimeout(done, 300));
        check('Escape dismisses', d.getAttribute('data-war-open') === 'false');
        log(results.join('; '));
      });
    },
    code: "import { browserCapabilities } from './capabilities';\nconsole.log(browserCapabilities(window));",
  },
);
