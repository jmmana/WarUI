import { alertArea } from './alert-feature-example.js';

export const alertA11yExample = alertArea('A07', [
  {
    title: 'Role and live region',
    text: 'Errors use role=alert, info uses status.',
    message: 'Announced by severity.',
    setup: ({ alert, button, log }) => {
      button('Snapshot', () =>
        log(JSON.stringify(alert.getAccessibilitySnapshot())),
      );
      button('Error', () => {
        alert.severity = 'error';
      });
    },
  },
  {
    title: 'Keyboard dismissal',
    text: 'Escape closes it while focus is inside.',
    message: 'Press Escape.',
    setup: ({ alert, button }) => {
      alert.closable = true;
      alert.closeOnEscape = true;
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Focus management',
    text: 'Opening focuses the action; closing restores focus.',
    message: 'Focus follows.',
    setup: ({ alert, button }) => {
      alert.open = false;
      alert.autoFocus = true;
      alert.initialFocus = 'ok';
      alert.primaryAction = { id: 'ok', label: 'OK' };
      alert.closable = true;
      button('Open', () => alert.show());
    },
  },
  {
    title: 'Accessible name',
    text: 'aria-label wins over the heading.',
    message: 'Named alert.',
    setup: ({ alert, button, log }) => {
      alert.heading = 'Backup';
      alert.description = 'Finished at noon.';
      alert.setAttribute('aria-label', 'Backup status');
      button('Snapshot', () =>
        log(JSON.stringify(alert.getAccessibilitySnapshot())),
      );
    },
  },
  {
    title: 'Forced colors',
    text: 'Windows high contrast uses system colors; the icon keeps severity.',
    message: 'Readable in forced colors.',
    setup: ({ alert }) => {
      alert.severity = 'warning';
      alert.primaryAction = { id: 'ok', label: 'OK' };
    },
  },
  {
    title: 'Reduced motion',
    text: 'With reduced motion the progress bar and animations stop.',
    message: 'Calm motion.',
    setup: ({ alert, button }) => {
      alert.autoClose = true;
      alert.duration = 8000;
      alert.showProgress = true;
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Screen-reader status text',
    text: 'Extra text is announced but not painted.',
    message: 'Visible text.',
    setup: ({ alert, button, log }) => {
      alert.statusText = 'Step 2 of 3.';
      button('Snapshot', () =>
        log(
          alert.shadowRoot?.querySelector('[part="text"] .sr-only')
            ?.textContent ?? '',
        ),
      );
    },
  },
  {
    title: 'Action keyboard order',
    text: 'Disabled actions are skipped by Tab.',
    message: 'Tab through me.',
    setup: ({ alert }) => {
      alert.primaryAction = { id: 'a', label: 'First' };
      alert.secondaryActions = [
        { id: 'b', label: 'Disabled', disabled: true },
        { id: 'c', label: 'Third' },
      ];
    },
  },
  {
    title: 'Politeness escalation',
    text: 'Raising politeness announces again.',
    message: 'Queue is full.',
    setup: ({ alert, button }) => {
      button('Assertive', () => {
        alert.politeness = 'assertive';
      });
      button('reannounce()', () => alert.reannounce());
    },
  },
  {
    title: 'Accessible progress',
    text: 'The bar is a progressbar with readable time.',
    message: 'Closing soon.',
    setup: ({ alert, button }) => {
      alert.autoClose = true;
      alert.duration = 10000;
      alert.showProgress = true;
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Touch target size',
    text: 'Close and actions are at least 44px.',
    message: 'Easy to tap.',
    setup: ({ alert }) => {
      alert.minTouchTarget = 44;
      alert.compact = true;
      alert.closable = true;
      alert.primaryAction = { id: 'ok', label: 'OK' };
    },
  },
  {
    title: 'Testing hooks',
    text: 'Test ids and a serialisable snapshot.',
    message: 'Testable alert.',
    setup: ({ alert, button, log }) => {
      alert.testId = 'demo';
      alert.primaryAction = { id: 'ok', label: 'OK' };
      button('Snapshot', () =>
        log(JSON.stringify(alert.getAccessibilitySnapshot(), null, 1)),
      );
    },
  },
]);
