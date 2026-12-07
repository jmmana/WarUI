import { alertArea } from './alert-feature-example.js';

export const alertPerformanceExample = alertArea('A11', [
  {
    title: 'Lightweight initial render',
    text: 'A closed alert renders no content.',
    message: 'Rendered on demand.',
    attrs: [['open', 'false']],
    setup: ({ alert, button }) => {
      button('Open', () => alert.show());
    },
  },
  {
    title: 'Open and close scheduling',
    text: 'Rapid toggles stay consistent.',
    message: 'Toggle me quickly.',
    setup: ({ alert, button }) => {
      alert.transitionDuration = 300;
      button('Toggle', () => alert.toggle());
    },
  },
  {
    title: 'Cleanup on disconnect',
    text: 'Removing the alert clears its timers.',
    message: 'I have a timer.',
    setup: ({ alert, button, log }) => {
      alert.autoClose = true;
      alert.duration = 20000;
      button('Remove', () => {
        alert.remove();
        log('removed');
      });
    },
  },
  {
    title: 'Size observation',
    text: 'Size changes are coalesced per frame.',
    message: 'Resize the window.',
    setup: ({ alert, listen }) => {
      alert.observeSize = true;
      listen('resize');
    },
  },
  {
    title: 'Lazy content',
    text: 'Slotted content is projected only once opened.',
    message: 'Heavy content.',
    setup: ({ alert, button }) => {
      alert.lazyContent = true;
      alert.open = false;
      button('Open', () => alert.show());
    },
  },
  {
    title: 'Deterministic queries',
    text: 'Test ids can be set or stripped.',
    message: 'Query me.',
    setup: ({ alert, button, log }) => {
      alert.testId = 'demo';
      button('List ids', () =>
        log(
          [
            ...(alert.shadowRoot?.querySelectorAll<HTMLElement>(
              '[data-testid]',
            ) ?? []),
          ]
            .map((node) => node.dataset.testid)
            .join(', '),
        ),
      );
      button('Strip', () => {
        alert.stripTestIds = true;
      });
    },
  },
  {
    title: 'Error fallback',
    text: 'A failing child shows the fallback.',
    message: 'Preview',
    setup: ({ alert, button, log }) => {
      alert.fallback = 'Preview unavailable.';
      alert.contentErrorCallback = (error) => log(String(error));
      button('Simulate failure', () =>
        alert.reportContentError('render failed'),
      );
    },
  },
  {
    title: 'Virtualised messages',
    text: 'Thousands of messages, few DOM nodes.',
    message: 'Import errors',
    setup: ({ alert }) => {
      alert.messages = Array.from(
        { length: 2000 },
        (_, i) => `Row ${i + 1} is invalid`,
      );
      alert.virtualizeMessages = true;
    },
  },
  {
    title: 'Performance metrics',
    text: 'Render timings are reported when enabled.',
    message: 'Measured.',
    setup: ({ alert, button, log }) => {
      alert.onMetrics = (metric) =>
        log(`${metric.name}: ${metric.duration.toFixed(2)} ms`);
      button('Update', () => {
        alert.heading = String(Date.now());
      });
    },
  },
  {
    title: 'Open rate limiting',
    text: 'Only two alerts animate at once.',
    message: 'Burst demo.',
    setup: ({ button, add }) => {
      button('Open five', () => {
        for (let i = 1; i <= 5; i++)
          add(`Alert ${i}`, {
            maxConcurrentOpen: 2,
            transitionDuration: 600,
            closable: true,
          });
      });
    },
  },
  {
    title: 'Deterministic snapshots',
    text: 'testMode freezes motion and progress.',
    message: 'Stable output.',
    setup: ({ alert }) => {
      alert.testMode = true;
      alert.autoClose = true;
      alert.showProgress = true;
      alert.transitionDuration = 500;
    },
  },
  {
    title: 'Graceful degradation',
    text: 'Open, close and announce need no modern APIs.',
    message: 'Works anywhere.',
    setup: ({ alert, button }) => {
      alert.observeSize = true;
      alert.syncAcrossTabs = true;
      alert.closable = true;
      button('Show', () => alert.show());
    },
  },
]);
