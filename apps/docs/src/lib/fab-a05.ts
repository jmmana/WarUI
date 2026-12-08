import { check, choice } from './element-example.js';
import { DIAL, type FabFeature } from './fab-feature-example.js';

const NAMED = [
  ...DIAL.slice(0, 2),
  { id: 'call', label: 'Call', icon: '☎', disabled: true, reason: 'Offline' },
];

export const FAB_A05: Record<string, FabFeature> = {
  F01: {
    title: 'Role and accessible name',
    description:
      'The FAB is a native button or link. Its name comes from aria-labelledby, aria-label or label, and aria-describedby text is added to the description.',
    expected: 'Pick a naming source and read the resulting name in the log.',
    controls: [
      choice('from', 'Name from', 'label', [
        'label',
        'aria-label',
        'aria-labelledby',
      ]),
    ],
    source: { 'aria-describedby': 'hint' },
    render(demo, values) {
      const id = `fab-name-${Math.floor(Math.random() * 1e9)}`;
      demo.frame.append(
        demo.node('h3', 'Team inbox', { id }),
        demo.node('p', 'Starts a draft.', { id: `${id}-d` }),
      );
      const from = String(values.from);
      const fab = demo.mount({
        'aria-describedby': `${id}-d`,
        ...(from === 'aria-label' ? { 'aria-label': 'Write to the team' } : {}),
        ...(from === 'aria-labelledby' ? { 'aria-labelledby': id } : {}),
      });
      void fab.updateComplete.then(() =>
        demo.log(
          `accessible name: ${fab.shadowRoot?.querySelector('[part=base]')?.getAttribute('aria-label')}`,
        ),
      );
    },
  },
  F02: {
    title: 'Keyboard map',
    description:
      'keymap lists every key the FAB answers in its current configuration, ready for a help screen. Nothing else is taken from the browser.',
    expected:
      'The list below changes with the options and every key in it works.',
    controls: [check('menu', 'Menu mode', true), check('movable', 'Movable')],
    source: { menu: true },
    code: 'for (const { keys, action } of fab.keymap) addHelpRow(keys, action);',
    render(demo, values) {
      const fab = demo.mount(
        { menu: values.menu === true, movable: values.movable === true },
        { actions: DIAL },
      );
      void fab.updateComplete.then(() => {
        for (const { keys, action } of [...fab.keymap].reverse())
          demo.log(`${keys}: ${action}`);
      });
    },
  },
  F03: {
    title: 'Focus management',
    description:
      'focus() targets the real button, closing the dial returns focus to it, and focus never stays on a removed action. Focus rings are always visible.',
    expected:
      'Focus the FAB, press Arrow up, then Escape: focus returns. Remove actions while one is focused and focus moves to the FAB.',
    source: {},
    code: 'fab.focus();',
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      demo.button('focus()', () => fab.focus());
      demo.button('Remove actions in 2 s', () => {
        setTimeout(() => {
          fab.actions = DIAL.slice(0, 1);
          demo.log('actions removed');
        }, 2000);
      });
    },
  },
  F04: {
    title: 'Screen-reader announcements',
    description:
      'Changes are spoken through a shared polite live region that groups bursts. announce-level is off, polite or verbose.',
    expected:
      'In verbose mode opening the dial is announced; Burst sends three messages and only the last is spoken. The text appears below.',
    controls: [
      choice('level', 'Level', 'verbose', ['off', 'polite', 'verbose']),
    ],
    source: { 'announce-level': 'verbose' },
    code: "fab.announce('Draft saved');",
    render(demo, values) {
      const fab = demo.mount(
        { 'announce-level': String(values.level) },
        { actions: DIAL },
      );
      const read = () =>
        setTimeout(() => {
          const region = fab.ownerDocument.querySelector(
            '[data-war-live-region=polite]',
          );
          demo.log(`live region: ${region?.textContent || '(silent)'}`);
        }, 600);
      demo.button('Burst', () => {
        for (const n of [1, 2, 3]) fab.announce(`Message ${n}`);
        read();
      });
      fab.addEventListener('war-open-change', read);
    },
  },
  F05: {
    title: 'Data as text alternative',
    description:
      'describe() returns the button and its actions as a sentence; text-alternative shows it or keeps it for assistive technology only.',
    expected:
      'The sentence names the FAB, its badge and each action with the reason of unavailable ones.',
    controls: [
      choice('mode', 'Text alternative', 'visible', [
        'visible',
        'hidden',
        'none',
      ]),
    ],
    source: { 'text-alternative': 'visible' },
    code: 'console.log(fab.describe());',
    render(demo, values) {
      const fab = demo.mount(
        {
          'text-alternative': String(values.mode),
          badge: '3',
          'badge-label': '3 unread',
        },
        { actions: NAMED },
      );
      demo.button('describe()', () => demo.log(fab.describe()));
    },
  },
  F06: {
    title: 'Item-level semantics',
    description:
      'In menu mode each action is a menuitem with its name, position in the set and state; disabled ones carry a reason and groups say they open a submenu.',
    expected:
      'Open the dial and move with the arrows; the log lists what each item exposes.',
    source: { menu: true },
    render(demo) {
      const fab = demo.mount({ menu: true, open: true }, { actions: NAMED });
      demo.button('Inspect', () => {
        for (const item of fab.shadowRoot!.querySelectorAll('[data-action]'))
          demo.log(
            `${item.getAttribute('aria-label')}: ${item.getAttribute('aria-posinset')} of ${item.getAttribute('aria-setsize')}, disabled=${item.getAttribute('aria-disabled')}`,
          );
      });
    },
  },
  F07: {
    title: 'Pointer-free alternatives',
    description:
      'Holding, dragging and hovering all have keyboard equivalents, listed by keyboardAlternatives.',
    expected:
      'Without a mouse: Shift+F10 opens the dial, Alt+arrows move the button, focus shows the tooltip.',
    source: { 'long-press': true, movable: true },
    code: 'console.table(fab.keyboardAlternatives);',
    render(demo) {
      const fab = demo.mount(
        { 'long-press': true, movable: true, tooltip: 'Compose a message' },
        { actions: DIAL },
      );
      demo.watch(fab, 'war-open-change', 'war-move');
      void fab.updateComplete.then(() => {
        for (const row of fab.keyboardAlternatives)
          demo.log(`${row.gesture}: ${row.alternative}`);
      });
    },
  },
  F08: {
    title: 'Tooltips and hover content',
    description:
      'The tooltip appears on hover and on focus, stays while the pointer is over it, is dismissed with Escape and is linked as a description.',
    expected:
      'Hover, then move onto the tooltip: it stays. Tab to the FAB and press Escape to dismiss it.',
    controls: [check('focus', 'Show on focus', true)],
    source: { tooltip: 'Write a message to anyone', 'show-on-focus': 'true' },
    render(demo, values) {
      demo.mount({
        tooltip: 'Write a message to anyone',
        'tooltip-delay': 100,
        'show-on-focus': String(values.focus),
      });
    },
  },
  F09: {
    title: 'High contrast and forced colours',
    description:
      'In forced-colours mode the FAB, actions, badge and progress ring use system colours and borders; disabled states use GrayText. Turn on the setting in your operating system or browser tools to see it.',
    expected:
      'With forced colours on, every control keeps a visible border and the disabled one stays distinguishable.',
    source: { badge: '2', progress: '60' },
    render(demo) {
      demo.mount({ badge: '2', progress: '60' });
      demo.mount({ disabled: true, label: 'Disabled', icon: '×' });
      demo.mount({ open: true, label: 'Dial', icon: '≡' }, { actions: NAMED });
      const forced = demo.frame.ownerDocument.defaultView?.matchMedia?.(
        '(forced-colors: active)',
      ).matches;
      demo.log(`forced colours active: ${forced === true}`);
    },
  },
  F10: {
    title: 'Reduced motion',
    description:
      'motion="auto" follows the system preference, reduce turns all animation off and full keeps it.',
    expected:
      'With reduce, the dial opens at once and the spinner stands still; with full it animates.',
    controls: [
      choice('motion', 'Motion', 'reduce', ['auto', 'reduce', 'full']),
    ],
    source: { motion: 'reduce' },
    render(demo, values) {
      demo.mount(
        { motion: String(values.motion), stagger: 150 },
        { actions: DIAL },
      );
      demo.mount({
        motion: String(values.motion),
        loading: true,
        label: 'Syncing',
      });
    },
  },
  F11: {
    title: 'Touch and magnification',
    description:
      'Even a mini FAB keeps a 44px target; touch-targets="large" raises targets and spacing to 56px. The label shortens with an ellipsis instead of forcing sideways scrolling.',
    expected:
      'Large targets spread the actions further apart; at 400% zoom nothing scrolls horizontally.',
    controls: [check('large', 'Large targets', true)],
    source: { size: 'sm', 'touch-targets': 'large' },
    render(demo, values) {
      demo.mount(
        {
          size: 'sm',
          open: true,
          ...(values.large ? { 'touch-targets': 'large' } : {}),
        },
        { actions: DIAL },
      );
      demo.mount({
        extended: true,
        label: 'A very long action label that must not push the page sideways',
      });
    },
  },
  F12: {
    title: 'Descriptions of change over time',
    description:
      'changeSummary says in words what changed since the previous render; describeChanges() also speaks it and war-change-summary delivers it.',
    expected: 'Change the badge or actions and read the sentence.',
    source: {},
    code: 'console.log(fab.describeChanges());',
    render(demo) {
      const fab = demo.mount({ badge: '1' }, { actions: DIAL.slice(0, 2) });
      let count = 1;
      demo.watch(fab, 'war-change-summary');
      demo.button('New mail', () => (fab.badge = String(++count)));
      demo.button('Toggle Call', () => {
        fab.actions = fab.actions?.length === 3 ? DIAL.slice(0, 2) : DIAL;
      });
      demo.button('describeChanges()', () => demo.log(fab.describeChanges()));
    },
  },
};
