import { choice, part, resultDemo } from './result-page-example.js';

const retry = { id: 'retry', label: 'Try again' };
const home = { id: 'home', label: 'Go home' };
const support = {
  id: 'support',
  label: 'Contact support',
  variant: 'ghost',
};
const failed = { status: 'error', heading: 'Could not load the report' };

export const f01 = resultDemo({
  id: 'RESU-A02-F01',
  title: 'Action list and war-action',
  expected: 'Clicking a button logs war-action with its id, index and label.',
  props: { ...failed, actions: [retry, home] },
});

export const f02 = resultDemo({
  id: 'RESU-A02-F02',
  title: 'Disabled actions',
  expected: 'The disabled button cannot be clicked and logs nothing.',
  props: { ...failed, actions: [{ ...retry, disabled: true }, home] },
});

export const f03 = resultDemo({
  id: 'RESU-A02-F03',
  title: 'Busy action',
  expected:
    'Try again shows a spinner with aria-busy for two seconds and ignores clicks meanwhile.',
  props: { ...failed, actions: [retry, home] },
  setup({ element }) {
    element.addEventListener('war-action', (event) => {
      if (event.detail.id !== 'retry') return;
      element.actions = [{ ...retry, loading: true }, home];
      setTimeout(() => {
        element.actions = [retry, home];
      }, 2000);
    });
  },
});

export const f04 = resultDemo({
  id: 'RESU-A02-F04',
  title: 'Links next to buttons',
  expected:
    'Actions with href render as links; target _blank adds rel="noopener noreferrer".',
  props: {
    heading: 'Page moved',
    actions: [
      retry,
      { label: 'Read the docs', href: '#docs' },
      {
        label: 'Status page',
        href: 'https://www.githubstatus.com',
        target: '_blank',
      },
    ],
  },
});

export const f05 = resultDemo({
  id: 'RESU-A02-F05',
  title: 'Slotted actions',
  expected: 'Your own controls join the action row and keep their behavior.',
  props: { heading: 'Invite sent' },
  markup:
    '<button slot="actions" type="button">Send another</button><a slot="actions" href="#team">View team</a>',
  setup({ element, log }) {
    element
      .querySelector('button')!
      .addEventListener('click', () => log('host button clicked'));
  },
});

export const f06 = resultDemo({
  id: 'RESU-A02-F06',
  title: 'Action alignment',
  expected: 'The row moves to the start, center or end, or buttons stretch.',
  props: { ...failed, actions: [retry, home] },
  controls: [
    choice('actionsAlign', 'Alignment', 'stretch', [
      'center',
      'start',
      'end',
      'stretch',
    ]),
  ],
  from: (values) => ({
    actionsAlign: String(values.actionsAlign) as 'center',
  }),
});

export const f07 = resultDemo({
  id: 'RESU-A02-F07',
  title: 'Action payloads',
  expected: 'The log shows the payload object exactly as it was assigned.',
  props: {
    ...failed,
    actions: [{ ...retry, payload: { reportId: 42, attempt: 2 } }],
  },
});

export const f08 = resultDemo({
  id: 'RESU-A02-F08',
  title: 'Generated action ids',
  expected: 'Actions without an id report action-1 and action-2.',
  props: { ...failed, actions: [{ label: 'First' }, { label: 'Second' }] },
});

export const f09 = resultDemo({
  id: 'RESU-A02-F09',
  title: 'Action icons',
  expected:
    'The icon is drawn before the label and hidden from screen readers.',
  props: {
    ...failed,
    actions: [
      { ...retry, icon: '↻' },
      { ...home, icon: '⌂' },
    ],
  },
});

export const f10 = resultDemo({
  id: 'RESU-A02-F10',
  title: 'Trigger actions from code',
  expected:
    'triggerAction logs the same event as a click and returns false for the disabled action.',
  props: { ...failed, actions: [retry, { ...home, disabled: true }] },
  setup({ element, button, log }) {
    for (const id of ['retry', 'home'])
      button(`triggerAction('${id}')`, async () =>
        log(`returned ${await element.triggerAction(id)}`),
      );
  },
});

export const f11 = resultDemo({
  id: 'RESU-A02-F11',
  title: 'One, two or more actions',
  expected:
    'The first action is primary, the rest secondary, with even spacing for any count.',
  props: failed,
  controls: [choice('count', 'Actions', '3', ['1', '2', '3', '5'])],
  from: (values) => ({
    actions: Array.from({ length: Number(values.count) }, (_, index) => ({
      label: `Action ${index + 1}`,
    })),
  }),
});

export const f12 = resultDemo({
  id: 'RESU-A02-F12',
  title: 'Clear actions at runtime',
  expected: 'Assigning an empty list or null removes every generated button.',
  props: { ...failed, actions: [retry, home] },
  setup({ element, button, log }) {
    const set = (actions: typeof element.actions) => async () => {
      element.actions = actions;
      await element.updateComplete;
      log(
        `buttons: ${part(element, 'actions').querySelectorAll('button').length}`,
      );
    };
    button('actions = []', set([]));
    button('actions = null', set(null));
    button('Restore', set([retry, home]));
  },
});
