import { check, choice, resultDemo } from './result-page-example.js';

export const f01 = resultDemo({
  id: 'RESU-A04-F01',
  title: 'Copy the reference code',
  expected:
    'Copy code writes the code to the clipboard, changes its label to Copied and logs war-code-copy.',
  props: {
    status: 'error',
    heading: 'Something broke',
    code: 'ERR-4QZ-118',
    copyableCode: true,
  },
});

export const f02 = resultDemo({
  id: 'RESU-A04-F02',
  title: 'Empty search results',
  expected: 'Reset filters clears the query and shows the matches again.',
  props: { preset: 'empty', layout: 'compact' },
  setup({ element, doc, log }) {
    const input = doc.createElement('input');
    input.type = 'search';
    input.value = 'zzz';
    input.setAttribute('aria-label', 'Search fruit');
    const list = doc.createElement('ul');
    element.before(input, list);
    const search = () => {
      const found = ['Apple', 'Banana', 'Cherry'].filter((name) =>
        name.toLowerCase().includes(input.value.toLowerCase()),
      );
      list.replaceChildren(
        ...found.map((name) => {
          const item = doc.createElement('li');
          item.textContent = name;
          return item;
        }),
      );
      element.hidden = found.length > 0;
      element.heading = `No fruit matches "${input.value}"`;
    };
    element.actions = [{ id: 'reset', label: 'Reset filters' }];
    element.addEventListener('war-action', () => {
      input.value = '';
      search();
      log('filters cleared');
    });
    input.addEventListener('input', search);
    search();
  },
});

export const f03 = resultDemo({
  id: 'RESU-A04-F03',
  title: 'Order confirmation',
  expected: 'Code, summary rows and two next steps confirm the purchase.',
  props: {
    status: 'success',
    heading: 'Thank you for your order',
    subtitle: 'We emailed the receipt.',
    code: 'ORDER-10482',
    copyableCode: true,
    variant: 'card',
    meta: [
      { label: 'Items', value: 2 },
      { label: 'Delivery', value: 'Friday' },
    ],
    actions: [
      { id: 'track', label: 'Track order' },
      { id: 'shop', label: 'Keep shopping', variant: 'ghost' },
    ],
  },
});

export const f04 = resultDemo({
  id: 'RESU-A04-F04',
  title: 'Access denied or sign-in required',
  expected: '401 offers sign-in; 403 offers a way to ask for access.',
  props: {},
  controls: [choice('preset', 'Case', '401', ['401', '403'])],
  from: (values) =>
    values.preset === '403'
      ? {
          preset: '403',
          subtitle: 'Ask an administrator for the Editor role.',
          actions: [{ id: 'request', label: 'Request access' }],
        }
      : {
          preset: '401',
          subtitle: 'Your session ended. Sign in to continue.',
          actions: [{ id: 'signin', label: 'Sign in' }],
        },
});

export const f05 = resultDemo({
  id: 'RESU-A04-F05',
  title: 'Offline and retry',
  expected:
    'Retry shows a busy button, fails twice and succeeds on the third attempt.',
  props: { preset: 'offline', actions: [{ id: 'retry', label: 'Retry' }] },
  setup({ element }) {
    let attempt = 0;
    element.addEventListener('war-action', () => {
      element.actions = [{ id: 'retry', label: 'Retry', loading: true }];
      setTimeout(() => {
        attempt++;
        if (attempt < 3) {
          element.subtitle = `Attempt ${attempt} failed. Try again in a moment.`;
          element.actions = [{ id: 'retry', label: 'Retry' }];
          return;
        }
        element.reset();
        element.status = 'success';
        element.heading = 'Back online';
      }, 700);
    });
  },
});

export const f06 = resultDemo({
  id: 'RESU-A04-F06',
  title: 'Scheduled maintenance',
  expected:
    'The remaining time counts down every second until the page returns.',
  props: { preset: 'maintenance' },
  setup({ element }) {
    let left = 30;
    const tick = () => {
      element.subtitle = left
        ? `We expect to be back in ${left} seconds.`
        : 'Maintenance finished. Reload to continue.';
      if (!left-- || !element.isConnected) clearInterval(timer);
    };
    const timer = setInterval(tick, 1000);
    tick();
  },
});

export const f07 = resultDemo({
  id: 'RESU-A04-F07',
  title: 'Stack traces and JSON payloads',
  expected:
    'Objects are shown as indented JSON and errors as their stack trace.',
  props: { status: 'error', heading: 'Unhandled error', detailsExpanded: true },
  controls: [choice('kind', 'Details value', 'object', ['object', 'error'])],
  from: (values) => ({
    details:
      values.kind === 'error'
        ? new Error('Cannot read property of undefined')
        : { code: 'E_PARSE', line: 4, hint: ['check commas'] },
  }),
  sources: {
    html: "page.details = { code: 'E_PARSE', line: 4 }; // or an Error",
  },
});

export const f08 = resultDemo({
  id: 'RESU-A04-F08',
  title: 'Custom details label',
  expected: 'The disclosure button uses your label.',
  props: { heading: 'Import failed', status: 'error', details: 'row 7: date' },
  controls: [
    choice('detailsLabel', 'Label', 'Ver el registro', [
      'Ver el registro',
      'Show server response',
    ]),
  ],
  from: (values) => ({ detailsLabel: String(values.detailsLabel) }),
});

export const f09 = resultDemo({
  id: 'RESU-A04-F09',
  title: 'Banner variant',
  expected:
    'The result becomes a start-aligned strip with a colored leading edge.',
  props: {
    variant: 'banner',
    subtitle: 'Update your payment method before Friday.',
    heading: 'Card expiring',
    actions: [{ label: 'Update card' }],
  },
  controls: [
    choice('status', 'Status', 'warning', [
      'success',
      'error',
      'warning',
      'info',
    ]),
  ],
  from: (values) => ({ status: String(values.status) }),
});

export const f10 = resultDemo({
  id: 'RESU-A04-F10',
  title: 'Card variant',
  expected: 'A border, radius and shadow box the result.',
  props: {
    variant: 'card',
    status: 'success',
    heading: 'Report ready',
    actions: [{ label: 'Download' }],
  },
});

export const f11 = resultDemo({
  id: 'RESU-A04-F11',
  title: 'All sections together',
  expected: 'Code, message, summary, actions and details coexist in order.',
  props: {
    status: 'error',
    heading: 'Deployment failed',
    subtitle: 'The previous version is still serving traffic.',
    code: 'DEP-77',
    copyableCode: true,
    meta: [
      { label: 'Environment', value: 'production' },
      { label: 'Duration (s)', value: 184 },
    ],
    actions: [
      { id: 'retry', label: 'Redeploy' },
      { id: 'logs', label: 'Open logs' },
    ],
    details: 'health check /ready returned 503',
  },
});

export const f12 = resultDemo({
  id: 'RESU-A04-F12',
  title: 'Missing optional fields',
  expected:
    'With null or undefined values no empty boxes, "null" text or errors appear.',
  props: { heading: 'Only a title' },
  controls: [check('nulls', 'Assign null to every optional field', true)],
  setup({ element, values }) {
    if (values.nulls !== true) return;
    Object.assign(element, {
      subtitle: null,
      code: undefined,
      details: null,
      meta: null,
      actions: undefined,
      maxWidth: null,
    });
  },
});
