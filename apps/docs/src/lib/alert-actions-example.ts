import { alertArea } from './alert-feature-example.js';

export const alertActionsExample = alertArea('A04', [
  {
    title: 'Primary and secondary action buttons',
    text: 'The primary action is emphasised and comes first.',
    message: 'Upload failed.',
    setup: ({ alert, listen }) => {
      alert.primaryAction = { id: 'retry', label: 'Retry' };
      alert.secondaryActions = [{ id: 'cancel', label: 'Cancel' }];
      listen('action');
    },
  },
  {
    title: 'Action click events',
    text: 'Each activation emits war-action with its id.',
    message: 'Message archived.',
    setup: ({ alert, listen }) => {
      alert.undoAction = { id: 'undo', label: 'Undo' };
      listen('action', 'undo');
    },
  },
  {
    title: 'Link-style actions',
    text: 'An action with href renders as a link.',
    message: 'A new version is out.',
    setup: ({ alert }) => {
      alert.primaryAction = { id: 'update', label: 'Update' };
      alert.secondaryActions = [
        { id: 'notes', label: 'Release notes', href: '#notes' },
      ];
    },
  },
  {
    title: 'Destructive action confirmation',
    text: 'Delete asks for confirmation before it runs.',
    message: 'The project has no members.',
    setup: ({ alert, listen }) => {
      alert.confirmDestructive = true;
      alert.primaryAction = {
        id: 'delete',
        label: 'Delete project',
        destructive: true,
      };
      listen('action');
    },
  },
  {
    title: 'Inline form controls',
    text: 'Submitting reports the collected values.',
    message: 'Get notified when the job ends.',
    setup: ({ alert, listen }) => {
      alert.formControls = [
        { name: 'email', label: 'Email', type: 'email', required: true },
      ];
      listen('form-submit');
    },
  },
  {
    title: 'Loading and disabled states',
    text: 'Loading shows a spinner; disabled cannot run.',
    message: 'Saving changes.',
    setup: ({ alert, button }) => {
      alert.primaryAction = { id: 'save', label: 'Save' };
      alert.secondaryActions = [{ id: 'skip', label: 'Skip', disabled: true }];
      button('Toggle loading', () => {
        alert.actionLoading = alert.actionLoading?.length ? [] : ['save'];
      });
    },
  },
  {
    title: 'Keyboard shortcuts',
    text: 'Focus an action and press R; the hint shows the key.',
    message: 'Connection lost.',
    setup: ({ alert, listen }) => {
      alert.primaryAction = { id: 'retry', label: 'Retry', shortcut: 'r' };
      listen('action');
    },
  },
  {
    title: 'Action overflow menu',
    text: 'Only two actions show; the rest are under More actions.',
    message: 'Three files conflict.',
    setup: ({ alert }) => {
      alert.maxVisibleActions = 2;
      alert.primaryAction = { id: 'merge', label: 'Merge' };
      alert.secondaryActions = ['Review', 'Ignore', 'Report'].map((label) => ({
        id: label,
        label,
      }));
    },
  },
  {
    title: 'Undo action pattern',
    text: 'Undo stops working after five seconds.',
    message: 'Email deleted.',
    setup: ({ alert, listen }) => {
      alert.undoAction = { id: 'undo', label: 'Undo', expiresIn: 5000 };
      listen('undo');
    },
  },
  {
    title: 'Action groups',
    text: 'Named groups are separated and keep tab order.',
    message: 'Report ready.',
    setup: ({ alert }) => {
      alert.secondaryActions = [
        { id: 'open', label: 'Open', group: 'File' },
        { id: 'save', label: 'Save', group: 'File' },
        { id: 'share', label: 'Share', group: 'Send' },
      ];
    },
  },
  {
    title: 'Disable all actions while busy',
    text: 'busy disables every action.',
    message: 'Processing payment.',
    setup: ({ alert, button }) => {
      alert.primaryAction = { id: 'pay', label: 'Pay' };
      alert.secondaryActions = [{ id: 'cancel', label: 'Cancel' }];
      button('Toggle busy', () => {
        alert.busy = !alert.busy;
      });
    },
  },
  {
    title: 'Result feedback inside the alert',
    text: 'Running the action turns the alert into its result.',
    message: 'Changes are not saved.',
    setup: ({ alert }) => {
      alert.severity = 'warning';
      alert.dismissible = true;
      alert.updateOnAction = true;
      alert.primaryAction = {
        id: 'save',
        label: 'Save',
        result: { severity: 'success', heading: 'Saved' },
      };
    },
  },
]);
