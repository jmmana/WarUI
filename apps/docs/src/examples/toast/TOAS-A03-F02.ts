import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F02',
  title: 'Primary and Secondary Actions',
  description:
    'Emphasise the main choice and subdue the other, inline or stacked.',
  expectedBehavior:
    'Reply is filled and Archive is a plain link. The stacked button places them vertically in the same order.',
  code: "toaster.actionLayout = 'stacked';\ntoast('New message', {\n  actions: [\n    { id: 'reply', label: 'Reply', variant: 'primary' },\n    { id: 'archive', label: 'Archive', variant: 'secondary' },\n  ],\n});",
  run({ toast, region, button, log }) {
    const show = (layout: 'inline' | 'stacked') => {
      region.setAttribute('action-layout', layout);
      toast('New message', {
        duration: 0,
        actions: [
          {
            id: 'reply',
            label: 'Reply',
            variant: 'primary',
            onClick: () => log('reply'),
          },
          {
            id: 'archive',
            label: 'Archive',
            variant: 'secondary',
            onClick: () => log('archive'),
          },
        ],
      });
    };
    button('Inline', () => show('inline'));
    button('Stacked', () => show('stacked'));
  },
});
