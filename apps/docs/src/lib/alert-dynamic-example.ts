import { alertArea } from './alert-feature-example.js';

export const alertDynamicExample = alertArea('A06', [
  {
    title: 'Conditional rendering',
    text: 'when=false hides the alert.',
    message: 'Condition met.',
    setup: ({ alert, button }) => {
      button('Toggle when', () => {
        alert.when = alert.when === false;
      });
    },
  },
  {
    title: 'Data-driven updates',
    text: 'Content and severity update in place.',
    message: 'Live data.',
    setup: ({ alert, button }) => {
      let n = 0;
      button('Update', () => {
        alert.heading = `Update ${++n}`;
        alert.severity = n % 2 ? 'warning' : 'success';
      });
    },
  },
  {
    title: 'Preference suppression',
    text: 'Do not show again is remembered.',
    message: 'Tip of the day.',
    setup: ({ alert, button }) => {
      alert.suppressible = true;
      alert.suppressionKey = 'docs-tip';
      button('Do not show again', () => alert.suppress());
      button('Reset preference', () => alert.clearSuppression());
    },
  },
  {
    title: 'Time visibility window',
    text: 'The alert appears after three seconds and leaves later.',
    message: 'Flash sale.',
    setup: ({ alert, button }) => {
      button('Schedule window', () => {
        alert.visibleFrom = new Date(Date.now() + 3000).toISOString();
        alert.visibleUntil = new Date(Date.now() + 8000).toISOString();
      });
    },
  },
  {
    title: 'Count limiting',
    text: 'After three shows it stays hidden.',
    message: 'Limited message.',
    setup: ({ alert, button }) => {
      alert.suppressionKey = 'docs-count';
      alert.maxShows = 3;
      button('Reset count', () => alert.resetShowCount());
    },
  },
  {
    title: 'Severity escalation',
    text: 'After five seconds it becomes an error.',
    message: 'Session expiring.',
    setup: ({ alert, button, listen }) => {
      alert.escalatedSeverity = 'error';
      alert.escalateAfter = 5000;
      listen('escalate');
      button('Cancel escalation', () => alert.cancelEscalation());
    },
  },
  {
    title: 'External store sync',
    text: 'The alert follows a store.',
    message: 'Store driven.',
    setup: ({ alert, button }) => {
      let count = 0;
      const listeners = new Set<() => void>();
      alert.select = (state) => ({ heading: `Pending: ${String(state)}` });
      alert.store = {
        getState: () => count,
        subscribe: (next) => {
          listeners.add(next);
          return () => listeners.delete(next);
        },
      };
      button('Dispatch', () => {
        count++;
        listeners.forEach((next) => next());
      });
    },
  },
  {
    title: 'Group visibility rules',
    text: 'Only the most severe alert of the group shows.',
    message: 'Info in the group.',
    setup: ({ alert, button, add }) => {
      alert.group = 'docs-group';
      alert.groupPolicy = 'highest-severity';
      button('Raise an error', () => {
        add('Error in the group.', {
          group: 'docs-group',
          groupPolicy: 'highest-severity',
          severity: 'error',
          closable: true,
        });
      });
    },
  },
  {
    title: 'Deferred display',
    text: 'Click anywhere to reveal it.',
    message: 'You interacted.',
    setup: ({ alert, button }) => {
      alert.deferUntil = 'interaction';
      button('Show now', () => alert.showNow());
    },
  },
  {
    title: 'Replacement and morphing',
    text: 'The same alert changes its content.',
    message: 'Uploading.',
    setup: ({ alert, button }) => {
      alert.morph = true;
      button('Finish', () =>
        alert.replace({ severity: 'success', message: 'Upload complete.' }),
      );
    },
  },
  {
    title: 'Cross-tab sync',
    text: 'Dismissing here dismisses it in other tabs.',
    message: 'Shared across tabs.',
    setup: ({ alert, button }) => {
      alert.broadcastKey = 'docs';
      alert.syncAcrossTabs = true;
      alert.closable = true;
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Feature flags',
    text: 'The flag decides, even asynchronously.',
    message: 'New feature.',
    setup: ({ alert, button }) => {
      let enabled = true;
      const check = () => {
        alert.flagProvider = () => Promise.resolve(enabled);
        alert.featureFlag = `demo-${String(Date.now())}`;
      };
      check();
      button('Toggle flag', () => {
        enabled = !enabled;
        check();
      });
    },
  },
]);
