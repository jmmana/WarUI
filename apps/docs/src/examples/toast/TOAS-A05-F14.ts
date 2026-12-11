import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F14',
  title: 'Grouping by category into summary toasts',
  description: 'Related toasts collapse into one summary.',
  expectedBehavior:
    'Once groupThreshold is reached the comment toasts merge into one summary with a count. Expanding lists the members; the build toast stays separate.',
  controls: [
    text('threshold', 'groupThreshold', '2'),
    text('summary', 'Summary template', '{count} new {group}'),
  ],
  code: "toaster.groupThreshold = 2;\ntoast('New comment', { groupId: 'comments' });",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      groupThreshold: number;
      groupSummary: string;
      expandGroup: (id: string, expanded?: boolean) => void;
    };
    toaster.groupThreshold = Number(values.threshold);
    toaster.groupSummary = String(values.summary);
    region.addEventListener('war-toaster-group-change', (event) => {
      const detail = (
        event as CustomEvent<{
          groupId: string;
          expanded: boolean;
          count: number;
        }>
      ).detail;
      log(
        `group ${detail.groupId}: ${detail.expanded ? 'expanded' : 'collapsed'} (${detail.count})`,
      );
    });
    button('Fire comment', () =>
      toast('New comment', { duration: 0, groupId: 'comments' }),
    );
    button('Fire build', () =>
      toast('Build failed', { duration: 0, type: 'error' }),
    );
    button('Expand group', () => toaster.expandGroup('comments'));
  },
});
