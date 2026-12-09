import { setDevMode } from '@warlockcode/warui';
import { check, choice, part, resultDemo } from './result-page-example.js';

const actions = [{ label: 'Retry' }, { label: 'Go back' }];
const q = (element: HTMLElement, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;

export const f01 = resultDemo({
  id: 'RESU-A05-F01',
  title: 'Status role and live announcements',
  expected:
    'The message region is role=status, or role=alert for errors, and starts with the status name. live="off" removes the role.',
  props: { heading: 'Upload complete' },
  controls: [
    choice('status', 'Status', 'error', ['success', 'error', 'warning']),
    choice('live', 'Live', 'auto', ['auto', 'off']),
  ],
  from: (values) => ({
    status: String(values.status),
    live: String(values.live) as 'auto',
  }),
  setup({ element, log }) {
    log(`role=${q(element, '.message').getAttribute('role') ?? 'none'}`);
  },
});

export const f02 = resultDemo({
  id: 'RESU-A05-F02',
  title: 'Heading level and section name',
  expected:
    'The title is a heading of the chosen level and names the surrounding region.',
  props: { heading: 'Subscription renewed' },
  controls: [choice('headingLevel', 'Level', '1', ['1', '2', '3'])],
  from: (values) => ({ headingLevel: Number(values.headingLevel) }),
  setup({ element, log }) {
    const heading = part(element, 'heading');
    log(
      `role=heading aria-level=${heading.getAttribute('aria-level')}; region labelled by it: ${part(element, 'base').getAttribute('aria-labelledby') === heading.id}`,
    );
  },
});

export const f03 = resultDemo({
  id: 'RESU-A05-F03',
  title: 'Focus on show',
  expected:
    'Pressing the button reveals an error and moves focus to its title.',
  props: { status: 'info', heading: 'Ready', focusOnShow: false },
  setup({ element, button }) {
    button('Fail the request', () => {
      element.focusOnShow = true;
      element.status = element.status === 'error' ? 'warning' : 'error';
      element.heading = 'Request failed';
    });
  },
  sources: {
    html: '<war-result-page status="error" heading="Request failed" focus-on-show></war-result-page>',
  },
});

export const f04 = resultDemo({
  id: 'RESU-A05-F04',
  title: 'Keyboard activation and tab order',
  expected:
    'Tab walks the actions in order and then the details button; Enter or Space activates.',
  props: { heading: 'Connection lost', actions, details: 'ws closed 1006' },
});

export const f05 = resultDemo({
  id: 'RESU-A05-F05',
  title: 'Visible focus rings',
  expected:
    'Tabbing shows a ring on actions, the details button and the details box; its color is a token.',
  props: { heading: 'Tab through me', actions, details: 'trace' },
  controls: [check('thick', 'Thicker ring')],
  setup({ element, values }) {
    if (values.thick === true)
      element.style.setProperty('--war-focus-ring-width', '4px');
  },
});

export const f06 = resultDemo({
  id: 'RESU-A05-F06',
  title: 'Accessible disclosure',
  expected: 'aria-expanded follows the state and aria-controls points at it.',
  props: { heading: 'Sync failed', details: 'conflict on row 3' },
  setup({ element, log }) {
    element.addEventListener('war-details-toggle', async () => {
      await element.updateComplete;
      const toggle = part(element, 'details-toggle');
      log(
        `aria-expanded=${toggle.getAttribute('aria-expanded')} aria-controls=${toggle.getAttribute('aria-controls')}`,
      );
    });
  },
});

const luminance = (color: string) => {
  const [r, g, b] = color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number)
    .map((value) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};

export const f07 = resultDemo({
  id: 'RESU-A05-F07',
  title: 'WCAG AA contrast',
  expected:
    'The measured ratios of title, icon and primary button against their backgrounds are logged and meet AA.',
  props: { heading: 'Contrast check', actions: [{ label: 'Primary' }] },
  controls: [
    choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    choice('status', 'Status', 'warning', [
      'success',
      'error',
      'warning',
      'info',
    ]),
  ],
  from: (values) => ({
    theme: String(values.theme),
    status: String(values.status),
  }),
  setup({ element, doc, log }) {
    const style = (node: HTMLElement) =>
      doc.defaultView!.getComputedStyle(node);
    const surface = style(part(element, 'base')).backgroundColor;
    const button = style(part(element, 'action'));
    for (const [name, value, need] of [
      ['title', ratio(style(part(element, 'heading')).color, surface), 4.5],
      ['icon', ratio(style(part(element, 'icon')).color, surface), 3],
      ['button', ratio(button.color, button.backgroundColor), 4.5],
    ] as const)
      log(
        `${name} ${value.toFixed(1)}:1 (needs ${need}:1) ${value >= need ? 'pass' : 'FAIL'}`,
      );
  },
});

const media = (query: string, doc: Document) =>
  doc.defaultView!.matchMedia(query).matches;

export const f08 = resultDemo({
  id: 'RESU-A05-F08',
  title: 'Forced colors',
  expected:
    'With Windows High Contrast (or DevTools forced-colors emulation) icon, badge and buttons use system colors.',
  props: { status: 'error', heading: 'Disk full', code: 'E28', actions },
  setup({ doc, log }) {
    log(`forced-colors active: ${media('(forced-colors: active)', doc)}`);
  },
});

export const f09 = resultDemo({
  id: 'RESU-A05-F09',
  title: 'Reduced motion',
  expected:
    'With reduced motion on, the busy spinner stops; nothing else animates.',
  props: { heading: 'Working', actions: [{ label: 'Saving', loading: true }] },
  setup({ element, doc, log }) {
    log(
      `reduced motion: ${media('(prefers-reduced-motion: reduce)', doc)}; spinner animation: ${doc.defaultView!.getComputedStyle(q(element, '.spinner')).animationName}`,
    );
  },
});

export const f10 = resultDemo({
  id: 'RESU-A05-F10',
  title: 'Decorative or informative icon',
  expected:
    'Without a label the icon is aria-hidden; with icon-label it is an image with that name.',
  props: { status: 'success', heading: 'Verified' },
  controls: [check('named', 'Give the icon a name')],
  from: (values) => ({
    iconLabel: values.named === true ? 'Identity verified' : '',
  }),
  setup({ element, log }) {
    const icon = part(element, 'icon');
    log(
      `aria-hidden=${icon.getAttribute('aria-hidden')} role=${icon.getAttribute('role')} name=${icon.getAttribute('aria-label')}`,
    );
  },
});

export const f11 = resultDemo({
  id: 'RESU-A05-F11',
  title: '44px touch targets',
  expected: 'Every generated action is at least 44 by 44 CSS pixels.',
  props: { heading: 'Targets', actions: [{ label: 'OK' }, { label: 'No' }] },
  setup({ element, log }) {
    for (const node of element.shadowRoot!.querySelectorAll('.action')) {
      const box = node.getBoundingClientRect();
      log(`${Math.round(box.width)} x ${Math.round(box.height)}`);
    }
  },
});

export const f12 = resultDemo({
  id: 'RESU-A05-F12',
  title: 'Development warning for a nameless result',
  expected:
    'In development mode a result without heading, preset or label warns once; naming it avoids the warning.',
  props: { heading: 'Named results stay quiet' },
  setup({ doc, target, button, log }) {
    button('Mount a nameless result', async () => {
      setDevMode(true);
      try {
        const page = doc.createElement('war-result-page');
        page.addEventListener('war-a11y-warning', (event) =>
          log(`warning: ${event.detail.message}`),
        );
        target.append(page);
        await page.updateComplete;
      } finally {
        setDevMode(false);
      }
    });
  },
});
