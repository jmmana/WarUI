import { warSpeedDialExample } from '../../lib/speed-dial-example.js';
import { CYPRESS_RECIPE, PLAYWRIGHT_RECIPE } from '../../lib/speed-dial-a09.js';

export default warSpeedDialExample(
  'SPEE-A09-F12',
  'End-to-end Playwright & Cypress recipes for speed dial workflows',
  'The recipe uses locator("war-speed-dial"), aria-expanded, data-war-open and accessible names, never internal classes. Run it against the live dial.',
  {
    setup: async ({ d, stage, el, button, log }) => {
      for (const [title, text] of [
        ['Playwright', PLAYWRIGHT_RECIPE],
        ['Cypress', CYPRESS_RECIPE],
      ] as const) {
        const pre = el('pre', text);
        pre.tabIndex = 0;
        pre.setAttribute('aria-label', `${title} recipe`);
        stage.append(pre);
      }
      button('Run E2E recipe demo', async () => {
        const steps: string[] = [];
        const step = (name: string, ok: boolean) =>
          steps.push(`${ok ? 'pass' : 'FAIL'} ${name}`);
        const trigger =
          d.shadowRoot!.querySelector<HTMLElement>('[part~="base"]')!;
        d.closeDial();
        await d.updateComplete;
        trigger.click();
        await d.updateComplete;
        step(
          'open: data-war-open and aria-expanded',
          d.getAttribute('data-war-open') === 'true' &&
            trigger.getAttribute('aria-expanded') === 'true',
        );
        let chosen = '';
        d.addEventListener(
          'war-select',
          (event) =>
            (chosen = (event as CustomEvent<{ id: string }>).detail.id),
          { once: true },
        );
        d.shadowRoot!.querySelector<HTMLElement>('[data-action]')?.click();
        await d.updateComplete;
        step('select an action by its label', chosen !== '');
        trigger.click();
        await d.updateComplete;
        trigger.focus();
        trigger.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            composed: true,
          }),
        );
        await d.updateComplete;
        await new Promise((done) => setTimeout(done, 300));
        step('Escape closes', d.getAttribute('data-war-open') === 'false');
        log(steps.join('; '));
      });
    },
    code: PLAYWRIGHT_RECIPE,
  },
);
