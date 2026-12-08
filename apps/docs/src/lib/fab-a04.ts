import { fabTesting } from '@warlockcode/warui';
import { check, choice } from './element-example.js';
import { DIAL, type FabFeature } from './fab-feature-example.js';

const wait = (ms: number, fail = false) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(
      () => (fail ? reject(new Error('Server said no')) : resolve()),
      ms,
    ),
  );

export const FAB_A04: Record<string, FabFeature> = {
  F01: {
    title: 'Primary click action and events',
    description:
      'A click fires the cancelable war-click event; with href the FAB is a real link. Disabled FABs fire nothing.',
    expected:
      'Click to log war-click. Tick disabled and clicks are ignored. The second FAB is a link with normal modifier-click behaviour.',
    controls: [check('disabled', 'Disabled')],
    source: { href: '#compose' },
    code: "fab.addEventListener('war-click', () => compose());",
    render(demo, values) {
      const disabled = values.disabled === true;
      demo.watch(demo.mount({ disabled }), 'war-click');
      demo.watch(
        demo.mount({
          label: 'Open link',
          icon: '↗',
          href: '#compose',
          disabled,
        }),
        'war-click',
      );
    },
  },
  F02: {
    title: 'Async action handling',
    description:
      'Return a promise from actionHandler: the FAB shows a spinner, ignores more clicks, and reports success, failure or a timeout.',
    expected:
      'Click once and again while it spins: only one run starts. Choose reject or timeout to see the error state, then Retry.',
    controls: [
      choice('result', 'Result', 'resolve', ['resolve', 'reject', 'timeout']),
    ],
    source: { 'action-timeout': 3000 },
    code: 'fab.actionHandler = async ({ signal }) => {\n  await fetch("/save", { method: "POST", signal });\n};',
    render(demo, values) {
      let runs = 0;
      const fab = demo.mount(
        { 'action-timeout': 1500, 'announce-level': 'verbose' },
        {
          actionHandler: () => {
            demo.log(`run ${++runs} started`);
            return wait(
              values.result === 'timeout' ? 5000 : 900,
              values.result === 'reject',
            );
          },
        },
      );
      demo.watch(fab, 'war-action-success', 'war-action-error');
      demo.button('Retry', () => fab.retry());
    },
  },
  F03: {
    title: 'Open a dialog, sheet or form',
    description:
      'opens links the FAB to a dialog, popover or drawer by id. When it closes, focus returns to the FAB.',
    expected:
      'Activate the FAB: the form opens in a modal dialog. Close it and the FAB has focus again.',
    controls: [check('missing', 'Point to a missing id')],
    source: { opens: 'compose-dialog' },
    render(demo, values) {
      const id = `fab-dialog-${Math.floor(Math.random() * 1e9)}`;
      const dialog = demo.node('dialog', '', {
        id,
        'aria-label': 'New message',
      });
      const form = demo.node('form', '', { method: 'dialog' });
      form.append(
        demo.node('input', '', {
          'aria-label': 'Subject',
          placeholder: 'Subject',
        }),
        demo.node('button', 'Close'),
      );
      dialog.append(form);
      demo.frame.append(dialog);
      const fab = demo.mount({ opens: values.missing ? 'nothing-here' : id });
      demo.watch(fab, 'war-target-missing');
      dialog.addEventListener('close', () => demo.log('dialog closed'));
    },
  },
  F04: {
    title: 'Confirm and undo',
    description:
      'confirm asks before running; undo keeps an Undo button for a configurable time, after which war-commit makes it final.',
    expected:
      'Click the FAB, confirm, then press Undo within the window, or wait for war-commit. Escape cancels.',
    controls: [
      choice('window', 'Undo window (ms)', '4000', ['2000', '4000', '8000']),
    ],
    source: { confirm: 'Delete the draft?', undo: 4000 },
    code: "fab.addEventListener('war-commit', () => deleteDraft());",
    render(demo, values) {
      const fab = demo.mount({
        icon: '×',
        label: 'Delete draft',
        confirm: 'Delete the draft?',
        undo: String(values.window),
      });
      demo.watch(fab, 'war-confirmed', 'war-cancel', 'war-undo', 'war-commit');
    },
  },
  F05: {
    title: 'Keyboard shortcut',
    description:
      'shortcut activates the FAB from anywhere on the page and is published as aria-keyshortcuts. Typing fields and IME composition are ignored.',
    expected:
      'Press Alt+Shift+N to log war-click. Typing the same keys in the text field does nothing.',
    source: { shortcut: 'Alt+Shift+N' },
    render(demo) {
      demo.frame.append(
        demo.node('input', '', {
          'aria-label': 'Notes',
          placeholder: 'Type here',
        }),
      );
      demo.watch(demo.mount({ shortcut: 'Alt+Shift+N' }), 'war-click');
    },
  },
  F06: {
    title: 'Long press and drag actions',
    description:
      'With long-press a click runs the primary action and holding opens the dial; drag onto an action and release to choose it. Shift+F10 or the Menu key open it from the keyboard.',
    expected:
      'Click logs war-click. Hold half a second, slide to an action and release: war-action is logged.',
    source: { 'long-press': true },
    code: `fab.actions = ${JSON.stringify(DIAL)};`,
    render(demo) {
      const fab = demo.mount({ 'long-press': true }, { actions: DIAL });
      demo.watch(fab, 'war-click', 'war-open-change', 'war-action');
    },
  },
  F07: {
    title: 'Contextual action switching',
    description:
      'contexts maps screen names to label, icon and actions; context picks one. Unknown names fall back to the base FAB.',
    expected:
      'Pick a context: icon, label and dial change and war-context-change reports it.',
    source: { context: 'inbox', extended: true },
    code: 'fab.contexts = { inbox: { label: "Write", icon: "✎" } };',
    render(demo) {
      const fab = demo.mount(
        { extended: true, context: 'inbox' },
        {
          contexts: {
            inbox: { label: 'Write', icon: '✎', actions: DIAL.slice(0, 2) },
            calendar: { label: 'New event', icon: '◷' },
            contacts: { label: 'Add contact', icon: '☺' },
          },
        },
      );
      demo.watch(fab, 'war-context-change');
      for (const name of ['inbox', 'calendar', 'contacts', 'unknown'])
        demo.button(name, () => (fab.context = name));
    },
  },
  F08: {
    title: 'Permission-based visibility',
    description:
      'permission is checked by your checkPermission function, sync or async. Denied FABs stay focusable and explain why, or hide. Without a resolver the answer is no.',
    expected:
      'Switch role: viewer is refused with a reason, guest hides the FAB, editor enables it after a short check.',
    controls: [choice('role', 'Role', 'viewer', ['viewer', 'editor', 'guest'])],
    source: { permission: 'post.create' },
    code: 'fab.checkPermission = (name) => api.can(name);',
    render(demo, values) {
      const role = String(values.role);
      const fab = demo.mount(
        { permission: 'post.create', tooltip: `Role: ${role}` },
        {
          checkPermission: () =>
            wait(500).then(() => ({
              allowed: role === 'editor',
              hidden: role === 'guest',
              reason: 'Viewers cannot create posts',
            })),
        },
      );
      demo.watch(fab, 'war-click');
      demo.button('Check again', () => {
        fab.refreshPermission();
        void wait(600).then(() =>
          demo.log(`permission: ${fab.getState().permission}`),
        );
      });
    },
  },
  F09: {
    title: 'Persistence of position and state',
    description:
      'persist-key remembers a dragged position and whether the dial is open, in localStorage. Blocked storage is ignored.',
    expected:
      'Open the dial, then press Remount: the new FAB opens again. Forget clears the stored state.',
    source: { 'persist-key': 'compose', movable: true },
    render(demo) {
      const mount = () =>
        demo.mount({ 'persist-key': 'docs-fab-a04' }, { actions: DIAL });
      let fab = mount();
      demo.button('Remount', () => {
        fab.remove();
        fab = mount();
        demo.log('remounted');
      });
      demo.button('Forget', () => {
        fab.hide();
        fab.ownerDocument.defaultView?.localStorage.removeItem(
          'war-fab:docs-fab-a04:open',
        );
        demo.log('stored state cleared');
      });
    },
  },
  F10: {
    title: 'Events and imperative API',
    description:
      'show(), close() and toggle() change the dial without events; user intent fires war-open-change then war-action, in that order.',
    expected:
      'Method buttons change the dial silently. Clicking the FAB and an action logs open-change, action, open-change.',
    source: {},
    code: 'fab.show();\nfab.toggle();\nfab.close();',
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      demo.watch(fab, 'war-click', 'war-open-change', 'war-action');
      demo.button('show()', () => fab.show());
      demo.button('toggle()', () => fab.toggle());
      demo.button('close()', () => fab.close());
    },
  },
  F11: {
    title: 'Analytics-free hooks',
    description:
      'war-interaction hands your app a plain record of each use. WarUI itself sends nothing anywhere.',
    expected:
      'Use the FAB and its dial: each step logs a record with type, id and time that your code may forward or drop.',
    source: {},
    code: "fab.addEventListener('war-interaction', (e) => metrics.add(e.detail));",
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      demo.watch(fab, 'war-interaction');
    },
  },
  F12: {
    title: 'Testing helpers',
    description:
      'fabTesting(element) opens the dial, chooses actions and reads state through the public API, so tests never depend on internal markup.',
    expected:
      'Press Run test: the helper chooses Chat and logs the state it saw.',
    source: {},
    code: "const fabUser = fabTesting(fab);\nawait fabUser.choose('chat');\nexpect(fabUser.state().open).toBe(false);",
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      demo.watch(fab, 'war-action');
      demo.button('Run test', () => {
        const user = fabTesting(fab);
        void user.choose('chat').then((chosen) => {
          demo.log(`chosen: ${chosen} ${JSON.stringify(user.state())}`);
        });
      });
    },
  },
};
