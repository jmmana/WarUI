import type { Example } from '../../lib/examples.js';
import { createElement } from '../../lib/form-model-example.js';
import { formSources } from '../../lib/form-example.js';
import { sleep } from '../../lib/form-submit-example.js';

/** What the server sends: it works as it is, before any script. */
export const SERVER_MARKUP = `<form action="/subscribe" method="post">
  <label for="a12f23-mail">Email</label>
  <input id="a12f23-mail" name="email" type="email" autocomplete="email" required />
  <label for="a12f23-pass">Password</label>
  <input id="a12f23-pass" name="password" type="password" minlength="8" required />
  <button type="submit">Log in</button>
</form>`;

/** Lists what was posted, and by whom; the demo itself never leaves the page. */
function renderEcho(target: HTMLElement) {
  const sent: { how: string; body: string }[] = [];
  const panel = createElement(target, 'pre', { 'aria-label': 'Echo' });
  const add = (how: string, body: string) => {
    sent.push({ how, body });
    panel.textContent = JSON.stringify({ sent }, null, 2);
  };
  panel.textContent = JSON.stringify({ sent }, null, 2);
  target.append(panel);
  target.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    add('native post', new URLSearchParams(data as never).toString());
  });
  return add;
}

/** Puts war-form around the form the page already shows, keeping the focus. */
async function setEnhanced(
  page: HTMLFormElement,
  enhance: boolean,
  add: (how: string, body: string) => void,
) {
  await import('@warlockcode/warui/components/form/war-form');
  const document = page.ownerDocument;
  const form = document.createElement('war-form');
  Object.assign(form, {
    enhance,
    afterSuccess: 'keep',
    onSubmit: async (values: Record<string, unknown>) => {
      await sleep(500);
      add('onSubmit', new URLSearchParams(values as never).toString());
    },
  });
  const active = document.activeElement as HTMLElement | null;
  page.before(form);
  form.append(page);
  if (active && page.contains(active)) active.focus();
}

const example: Example = {
  featureId: 'FORM-A12-F23',
  title: 'Progressive enhancement',
  description:
    "Write a real `<form action method>` with named, `required` and typed fields: it works before any script. Once the form code runs it, `war-form` sets `data-warform-enhanced` and `isEnhanced`. `enhance = false` leaves the form to the browser. A submit made before `war-form` is on the page is the browser's; one made while its code arrives is held and sent once.",
  expectedBehavior:
    'With JavaScript off, or before the delay ends, Log in posts natively. After it, the same button runs `onSubmit`.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'off',
      label: 'Simulate JavaScript disabled',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'delay',
      label: 'Hydration delay (seconds)',
      type: 'number',
      default: 0,
      min: 0,
      max: 5,
    },
    { name: 'enhance', label: 'Enhance', type: 'checkbox', default: true },
  ],
  sources: {
    ...formSources('', '', 'form.onSubmit = (values) => logIn(values);'),
    html: `<war-form>\n${SERVER_MARKUP}\n</war-form>`,
  },
  async render(target, values) {
    target.innerHTML = SERVER_MARKUP.replace(/^<form[^>]*>|<\/form>$/g, '');
    const page = createElement(target, 'form', {
      action: '/subscribe',
      method: 'post',
    });
    page.append(...target.childNodes);
    target.append(page);
    const add = renderEcho(target);
    if (values['off'] === true) return;
    const run = () => setEnhanced(page, values['enhance'] !== false, add);
    const delay = Number(values['delay'] ?? 0) * 1000;
    if (!delay) return run();
    setTimeout(() => page.isConnected && void run(), delay);
  },
};

export default example;
