import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};
const confirm = { ...base, commitMode: 'confirm', display: 'inline' };

export const batch6Demos: Record<string, Feature> = {
  'DATE-A19-F03': {
    title: 'Focused state and focus ring',
    behaviour:
      'focus() moves focus into the picker and the ring is drawn from the focus tokens; blur() leaves it.',
    props: { ...base, focusRingWidth: 3 },
    setup: (h) => {
      h.button('focus()', () => h.el.focus());
      h.button('blur()', () => h.el.blur());
    },
  },
  'DATE-A19-F04': {
    title: 'Hovered state',
    behaviour: 'Hover a day: day-hover is logged with its date.',
    props: base,
    setup: (h) =>
      h.el.addEventListener('war-day-hover', (e) => {
        h.log(
          `hover ${(e as CustomEvent<{ date: Date }>).detail.date.toISOString().slice(0, 10)}`,
        );
      }),
  },
  'DATE-A19-F10': {
    title: 'Status precedence and live announcements',
    behaviour:
      'With announceStatus the status message is also read out through the live region.',
    props: {
      ...base,
      announce: true,
      announceStatus: true,
      status: 'warning',
      statusMessage: 'Only 2 rooms left.',
    },
  },
  'DATE-A19-F19': {
    title: 'Footer action bar configuration',
    behaviour:
      'Custom footer buttons appear under the grid; each click logs action-click with its id.',
    props: {
      ...base,
      footerActions: [
        { id: 'next-week', label: 'Next week' },
        { id: 'flexible', label: 'Flexible dates' },
      ],
    },
    setup: (h) =>
      h.el.addEventListener('war-action-click', (e) =>
        h.log(`action ${(e as CustomEvent<{ id: string }>).detail.id}`),
      ),
  },
  'DATE-A19-F21': {
    title: 'Deferred-commit dismissal policy',
    behaviour:
      'In confirm mode, dismissBehavior decides whether closing the popup commits or discards the pending day.',
    props: { ...confirm, display: 'popup', dismissBehavior: 'discard' },
    setup: (h) => {
      h.button('Open', () => h.el.show());
      h.button('Dismiss commits', () => {
        h.el.dismissBehavior = 'commit';
      });
    },
  },
  'DATE-A19-F22': {
    title: 'Pending vs committed visual indicator',
    behaviour:
      'After picking a day in confirm mode a "Not saved yet" note shows until OK is pressed.',
    props: {
      ...confirm,
      showPendingIndicator: true,
      pendingIndicatorText: 'Not saved yet',
    },
  },
  'DATE-A19-F23': {
    title: 'Combined state matrix',
    behaviour:
      'disabled, loading and status combine: loading text and the status message both show while the grid is locked.',
    props: {
      ...base,
      disabled: true,
      loading: true,
      loadingText: 'Syncing…',
      status: 'error',
      statusMessage: 'Offline.',
    },
  },
};
