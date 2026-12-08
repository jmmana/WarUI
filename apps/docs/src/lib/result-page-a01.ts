import { check, choice, part, resultDemo } from './result-page-example.js';

const statuses = ['success', 'error', 'warning', 'info'] as const;
const presets = [
  '404',
  '403',
  '401',
  '500',
  'empty',
  'offline',
  'maintenance',
] as const;

export const f01 = resultDemo({
  id: 'RESU-A01-F01',
  title: 'Semantic result statuses',
  expected:
    'Each status changes the icon shape, its theme color and the hidden status name; error is announced as an alert.',
  props: { heading: 'Export finished' },
  controls: [choice('status', 'Status', 'success', statuses)],
  from: (values) => ({ status: String(values.status) }),
});

export const f02 = resultDemo({
  id: 'RESU-A01-F02',
  title: 'Title, subtitle and body message',
  expected:
    'The title, the subtitle and the body paragraph stack in reading order.',
  props: {
    status: 'success',
    heading: 'Payment received',
    subtitle: 'A receipt was sent to your inbox.',
  },
  markup: '<p>Your order ships within two business days.</p>',
});

export const f03 = resultDemo({
  id: 'RESU-A01-F03',
  title: 'Reference code badge',
  expected:
    'The code appears as a badge above the title and stays left to right.',
  props: { status: 'error', heading: 'Request failed' },
  controls: [choice('code', 'Code', '502', ['502', 'ERR-7F3A', 'HTTP 429'])],
  from: (values) => ({ code: String(values.code) }),
});

export const f04 = resultDemo({
  id: 'RESU-A01-F04',
  title: 'Collapsible technical details',
  expected:
    'The disclosure button shows and hides the diagnostics and each change is logged.',
  props: {
    status: 'error',
    heading: 'Upload failed',
    detailsLabel: 'Show diagnostics',
    details: 'POST /files 413\nlimit=10MB size=18MB',
  },
  controls: [check('detailsExpanded', 'Start expanded')],
  from: (values) => ({ detailsExpanded: values.detailsExpanded === true }),
});

export const f05 = resultDemo({
  id: 'RESU-A01-F05',
  title: 'Custom icon or illustration',
  expected:
    'The text icon replaces the status icon; the slotted drawing wins over both.',
  props: { status: 'success', heading: 'Deployed' },
  controls: [choice('source', 'Icon source', 'slot', ['slot', 'icon', 'none'])],
  setup({ element, doc, values }) {
    if (values.source === 'icon') element.icon = '★';
    if (values.source !== 'slot') return;
    const art = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    art.setAttribute('slot', 'icon');
    art.setAttribute('viewBox', '0 0 24 24');
    art.innerHTML =
      '<path fill="currentColor" d="M12 2l4 9-4 11-4-11z"></path>';
    element.append(art);
  },
  sources: {
    html: '<war-result-page heading="Deployed">\n  <svg slot="icon" viewBox="0 0 24 24"><path d="M12 2l4 9-4 11-4-11z" /></svg>\n</war-result-page>',
  },
});

export const f06 = resultDemo({
  id: 'RESU-A01-F06',
  title: 'Domain presets',
  expected:
    'A preset fills in status, code and title without any other property.',
  controls: [choice('preset', 'Preset', '404', presets)],
  from: (values) => ({ preset: String(values.preset) }),
});

export const f07 = resultDemo({
  id: 'RESU-A01-F07',
  title: 'Summary key and value rows',
  expected: 'Rows render as a description list under the message.',
  props: {
    status: 'success',
    heading: 'Order confirmed',
    meta: [
      { label: 'Order', value: 'A-2041' },
      { label: 'Items', value: 3 },
      { label: 'Total', value: '$84.00' },
    ],
  },
});

export const f08 = resultDemo({
  id: 'RESU-A01-F08',
  title: 'Extra and body slots',
  expected:
    'Default slot content sits under the subtitle and extra content before the actions.',
  props: {
    heading: 'Account created',
    actions: [{ label: 'Open dashboard' }],
  },
  markup:
    '<p>Body: verify your email within 24 hours.</p><small slot="extra">Extra: you can change this later in settings.</small>',
});

export const f09 = resultDemo({
  id: 'RESU-A01-F09',
  title: 'Hide the status icon',
  expected: 'Turning the toggle off removes the icon and keeps the message.',
  props: { status: 'warning', heading: 'Storage almost full' },
  controls: [check('showIcon', 'Show icon', true)],
  from: (values) => ({ showIcon: values.showIcon === true }),
  sources: {
    html: '<war-result-page heading="Storage almost full" show-icon="false"></war-result-page>',
  },
});

export const f10 = resultDemo({
  id: 'RESU-A01-F10',
  title: 'Status change events',
  expected:
    'Each button changes the status and logs war-status-change with the previous one.',
  props: { status: 'info', heading: 'Build queued' },
  setup({ element, button }) {
    for (const status of statuses)
      button(status, () => {
        element.status = status;
      });
  },
});

export const f11 = resultDemo({
  id: 'RESU-A01-F11',
  title: 'Reset and reuse one element',
  expected:
    'Reset clears every property, so the next outcome has no leftovers from the failure.',
  props: {
    status: 'error',
    heading: 'Sync failed',
    code: 'SYNC-9',
    details: 'timeout after 30s',
  },
  setup({ element, button }) {
    button('Reset and show success', () => {
      element.reset();
      element.status = 'success';
      element.heading = 'Synced';
    });
  },
});

export const f12 = resultDemo({
  id: 'RESU-A01-F12',
  title: 'Immediate first paint',
  expected:
    'The log shows that the title is in the shadow root as soon as the first update resolves.',
  setup({ doc, target, button, log }) {
    button('Mount every preset', async () => {
      for (const preset of presets) {
        const page = doc.createElement('war-result-page');
        page.preset = preset;
        page.layout = 'compact';
        target.append(page);
        await page.updateComplete;
        log(`${preset}: ${part(page, 'heading').textContent!.trim()}`);
      }
    });
  },
  props: { preset: 'empty' },
});
