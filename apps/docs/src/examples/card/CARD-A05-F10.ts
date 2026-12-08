import { cardActionsExample } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F10',
  title: 'Split-button and compound actions',
  expectedBehavior:
    'The main part runs Save; the chevron opens Save as draft and Save and publish, each firing on its own.',
  controls: [],
  props: () => ({
    primaryAction: {
      id: 'save',
      label: 'Save',
      items: [
        { id: 'draft', label: 'Save as draft' },
        { id: 'publish', label: 'Save and publish' },
      ],
    },
  }),
});
