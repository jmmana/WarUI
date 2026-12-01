import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { renderPanel, type PanelAction } from '../../lib/panel-demo.js';

const source = `const actions = [
  { id: 'refresh', label: 'Refresh', icon: '\\u21BB' },
  { id: 'settings', label: 'Settings', icon: '\\u2699' },
  { id: 'export', label: 'Export' },
  { id: 'share', label: 'Share' },
];
const { inline, overflow } = resolveActions(actions, 2);
// inline -> header buttons, overflow -> items of the "More actions" menu
const event = activateAction('sales', actions, 'refresh', clickEvent);
// { panelId, actionId, originalEvent }, or undefined for disabled actions`;

export default {
  featureId: 'DASH-A02-F07',
  title: 'Panel header action buttons',
  description:
    'A panel with four header actions. Actions beyond overflowAfter move into a "More actions" menu button.',
  expectedBehavior:
    'Clicking an action logs panelAction with panelId and actionId. Overflowed actions appear in a menu that opens with Enter, Space or the arrow keys, navigates with arrow keys and closes with Escape, returning focus to the menu button. Disabled actions have aria-disabled=true and emit no events.',
  status: 'experimental',
  controls: [
    {
      name: 'overflowAfter',
      label: 'overflowAfter',
      type: 'number',
      default: 2,
      min: 0,
      max: 4,
    },
    {
      name: 'disableRefresh',
      label: "Disable 'refresh'",
      type: 'checkbox',
      default: false,
    },
    {
      name: 'hideSettings',
      label: "Hide 'settings'",
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'actions',
      type: 'PanelAction[]',
      description: 'Header actions. Duplicate ids warn and the first wins.',
    },
    {
      kind: 'Type',
      name: 'PanelAction',
      type: '{ id, label, icon?, disabled?, hidden? }',
      description:
        'A missing label is a dev error; the icon is used as the accessible name fallback.',
    },
    {
      kind: 'Property',
      name: 'overflowAfter',
      type: 'number',
      description:
        'Visible actions beyond this count render in a menu button. Default: no overflow.',
    },
    {
      kind: 'Event',
      name: 'panelAction',
      type: '{ panelId, actionId, originalEvent }',
      description: 'Fires when an enabled action is activated.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const actions: PanelAction[] = [
      {
        id: 'refresh',
        label: 'Refresh',
        icon: '\u21BB',
        disabled: values.disableRefresh === true,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: '\u2699',
        hidden: values.hideSettings === true,
      },
      { id: 'export', label: 'Export', icon: '\u21E9' },
      { id: 'share', label: 'Share', icon: '\u21EA' },
    ];
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Event log');
    const panel = renderPanel(doc, {
      id: 'sales',
      title: 'Sales',
      height: '8rem',
      actions,
      overflowAfter: Number(values.overflowAfter),
      onAction: ({ panelId, actionId, originalEvent }) => {
        const item = doc.createElement('li');
        item.textContent = `panelAction ${JSON.stringify({ panelId, actionId, originalEvent: originalEvent.type })}`;
        log.prepend(item);
      },
      body: doc.createTextNode('Widget content'),
    });
    target.append(
      panel,
      action(doc, 'Clear log', () => log.replaceChildren()),
      log,
    );
  },
} satisfies Example;