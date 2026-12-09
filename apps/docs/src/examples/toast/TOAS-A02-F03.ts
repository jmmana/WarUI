import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F03',
  title: 'Type icons and icon slot override',
  description: 'Default icon per type, a custom icon, or no icon at all.',
  expectedBehavior:
    'Each toast shows a different icon: default, string, element or none.',
  code: "toast.info('Custom', { icon: '★' });\ntoast.info('No icon', { icon: null });",
  run({ toast, button }) {
    button('Default icon', () => toast.warning('Default icon'));
    button('Text icon', () => toast.info('Star', { icon: '★' }));
    button('Element icon', () => {
      const icon = document.createElement('strong');
      icon.textContent = '!';
      toast.error('Element icon', { icon });
    });
    button('No icon', () => toast.success('No icon', { icon: null }));
  },
});
