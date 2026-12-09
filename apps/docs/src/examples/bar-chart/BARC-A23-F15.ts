import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F15',
  title: 'Customizing Context Menu Items',
  description: 'Your own menu items with checks, shortcuts and submenus.',
  expectedBehavior:
    'The submenu opens with hover, Enter or Right arrow; actions are logged.',
  code: "  contextMenu: { items: [\n    { id: 'pin', label: 'Pin chart', checked: true, shortcut: 'P' },\n    { id: 'old', label: 'Not available', disabled: true },\n    { id: 'share', label: 'Share', children: [{ id: 'mail', label: 'By e-mail' }, { id: 'link', label: 'Copy link' }] },\n  ] },\n  onEvent: 'war-context-menu-action',",
  props: {
    contextMenu: {
      items: [
        { id: 'pin', label: 'Pin chart', checked: true, shortcut: 'P' },
        { id: 'old', label: 'Not available', disabled: true },
        {
          id: 'share',
          label: 'Share',
          children: [
            { id: 'mail', label: 'By e-mail' },
            { id: 'link', label: 'Copy link' },
          ],
        },
      ],
    },
    onEvent: 'war-context-menu-action',
  },
});
