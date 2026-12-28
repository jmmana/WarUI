import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f22-name', 'Name', 'user.name', 'value="Ana" required')}
${field('a12f22-city', 'City', 'user.city', 'value="Quito"')}
<fieldset>
  <legend>Send me (a box left unchecked sends nothing)</legend>
  <label><input type="checkbox" name="topics" value="news" checked /> News</label>
  <label><input type="checkbox" name="topics" value="offers" /> Offers</label>
</fieldset>
${field('a12f22-file', 'Photo (needs multipart)', 'photo', 'type="file"')}
<button type="submit">Send</button>`;

const createOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }));

const MULTIPART = 'multipart/form-data';

/** The request the browser would make, as a server would read it. */
function formatRequest(page: HTMLFormElement): string {
  const method = page.method.toUpperCase();
  const entries = [...new FormData(page)].map(
    ([name, value]): [string, string] => [
      name,
      typeof value === 'string' ? value : value.name,
    ],
  );
  const address = page.getAttribute('action') ?? '';
  if (method === 'GET')
    return `GET ${address}?${new URLSearchParams(entries).toString()}`;
  const body =
    page.enctype === MULTIPART
      ? entries.map(([name, value]) => `${name}=${value}`).join('\n')
      : new URLSearchParams(entries).toString();
  return `${method} ${address}\nContent-Type: ${page.enctype}\n\n${body}`;
}

const example: Example = {
  featureId: 'FORM-A12-F22',
  title: 'Native submission',
  description:
    'With no `onSubmit`, or with `nativeSubmit`, the browser posts the page\'s `<form>` after the checks pass, with its own `action`, `method` and `enctype`. `nameSerialization="bracket"` posts `user.name` as `user[name]`.',
  expectedBehavior:
    'Send shows the request the browser would make; this demo keeps it on the page. An empty name is stopped by the checks.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'method',
      label: 'method',
      type: 'select',
      default: 'post',
      options: createOptions(['post', 'get']),
    },
    {
      name: 'encType',
      label: 'encType',
      type: 'select',
      default: MULTIPART,
      options: createOptions([MULTIPART, 'application/x-www-form-urlencoded']),
    },
    {
      name: 'names',
      label: 'nameSerialization',
      type: 'select',
      default: 'bracket',
      options: createOptions(['bracket', 'dot']),
    },
    { name: 'checks', label: 'Validation', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    'form.nameSerialization = \'bracket\';\n// <form action="/profile" method="post" enctype="multipart/form-data"> inside war-form',
  ),
  async render(target, values) {
    let request = '';
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        nameSerialization: values['names'] === 'dot' ? 'dot' : 'bracket',
      },
      panel: () => ({ request }),
    });
    const page = form.formElement!;
    page.setAttribute('action', '/echo');
    page.method = String(values['method'] ?? 'post');
    page.enctype = String(values['encType'] ?? MULTIPART);
    if (values['checks'] === false)
      page.querySelector('[required]')!.removeAttribute('required');
    // The demo sends nothing: it reads what would go.
    form.addEventListener('war-form-submit', () => {
      request = formatRequest(page);
      target.querySelector('pre')!.textContent = JSON.stringify(
        { request },
        null,
        2,
      );
    });
  },
};

export default example;
